import MFPDesignSystem
import MFPNavigation
import SwiftUI

/// The day's energy at the top, before the guide and the notices (RN-INI-PAINEL-002).
struct PanelEnergy: View {
    let state: PanelState
    let navigate: (Route) -> Void
    var body: some View {
        switch state.energy {
        case nil, .failed: EmptyView()
        case .loading: Late { EnergySkeleton() }
        case .ready(let nutrition): EnergyWidget(me: state.me, nutrition: nutrition, navigate: navigate)
        }
    }
}

/// The widgets of today, of the streak and of the week, inside a `MfpWidgetGrid`, in the fixed order of RN-INI-PAINEL-002.
/// `generate` opens the menu or, offline, says why it cannot.
struct HomePanel: View {
    let state: PanelState
    let navigate: (Route) -> Void
    let generate: () -> Void
    let retry: () -> Void

    var body: some View {
        ForEach(state.order, id: \.self) { slot in
            switch state.answer(slot) {
            case .failed: PanelError(slot: slot, retry: retry)
            case .loading: if slot != .celebration { Late { WidgetSkeleton(format: slot.format) } }
            case .ready: widget(slot)
            }
        }
    }

    /// Only drawn with every read of the widget ready (`PanelState.answer`).
    @ViewBuilder private func widget(_ slot: PanelSlot) -> some View {
        let members = state.members.value ?? [], menus = state.menus.value ?? []
        let nutrition = state.nutrition.value, health = state.health?.value, date = state.now.date
        switch slot {
        case .diary:
            if let nutrition { DiaryWidget(rings: state.rings(nutrition), empty: diaryIsEmpty(nutrition), navigate: navigate) }
        case .menuToday:
            TodayMenuWidget(menu: todayMenu(menus, now: state.now), navigate: navigate, generate: generate)
        case .workoutToday:
            if let health { TodayWorkoutWidget(workouts: todayWorkouts(members, health: health, me: state.me), navigate: navigate) }
        case .celebration:
            if state.celebrating, let streak = state.streak {
                CelebrationWidget(days: streak.days, workout: health?.of(state.me)?.on(date)?.workoutRequired == true)
            }
        case .fullDay:
            if let today = state.today { FullDayWidget(day: today, training: health?.of(state.me)?.today.state == .inProgress, navigate: navigate) }
        case .streak:
            if let streak = state.streak, let nutrition {
                StreakWidget(streak: streak, best: state.best, familyDays: familyWeek(members, nutrition: nutrition, health: health), navigate: navigate)
            }
        case .menuWeek:
            if let nutrition { MenuWeekWidget(week: menuWeek(menus, nutrition: nutrition, me: state.me, today: date), navigate: navigate, generate: generate) }
        case .workoutWeek:
            if let health { TrainingWeekWidget(week: trainingWeek(members, health: health, today: date), today: date, navigate: navigate) }
        case .goals:
            if let health { GoalsWidget(goal: goalWidget(members, health: health, me: state.me), navigate: navigate) }
        }
    }
}

private extension PanelSlot {
    var format: MfpWidgetFormat {
        switch self {
        case .fullDay, .streak, .goals: .circle
        case .workoutWeek: .square
        default: .rect
        }
    }
}

// MARK: - Loading

/// The first load of the whole panel (RF-APP-DADOS-001, RN-APP-DADOS-007): nothing for 300 ms, then the first widgets of `order`
/// in their real sizes, announced once.
struct PanelFirstLoad: View {
    let order: [PanelSlot]
    var body: some View {
        MfpFirstLoad { PanelSkeleton(order: order) }
    }
}

struct PanelSkeleton: View {
    let order: [PanelSlot]
    var body: some View {
        VStack(spacing: 0) { PanelPlaces(order: order) }
            .accessibilityElement(children: .ignore)
            .accessibilityLabel(T.homeLoading)
            .accessibilityAddTraits(.updatesFrequently)
            .accessibilityIdentifier(HomeTags.loading)
    }
}

/// The first widgets, with their shapes: the day summary, the ones of today and the streak, as approved.
private struct PanelPlaces: View {
    static let first = 5
    let order: [PanelSlot]
    var body: some View {
        MfpWidgetGrid {
            if order.contains(.diary) { EnergySkeleton() }
            ForEach(order.filter { $0 != .celebration }.prefix(Self.first), id: \.self) { WidgetSkeleton(format: $0.format) }
        }
    }
}

/// One widget still loading among the others: it keeps its place from the start and draws the shapes after 300 ms, silent.
private struct Late<Skeleton: View>: View {
    @ViewBuilder let skeleton: Skeleton
    @State private var shown = false
    var body: some View {
        skeleton.opacity(shown ? 1 : 0).accessibilityHidden(true)
            .task { if await mfpSkeletonWait() { shown = true } }
    }
}

private struct WidgetSkeleton: View {
    let format: MfpWidgetFormat
    var body: some View {
        MfpWidget(format) {
            MfpSkeleton(label: "") {
                if format == .circle {
                    bar(78, 10); bar(95, 18); bar(78, 10)
                } else {
                    MfpSkeletonShapeView(.textSmall).padding(.vertical, 9)
                    MfpSkeletonShapeView(.title)
                    MfpSkeletonShapeView(.text)
                }
            }
        }
    }

    private func bar(_ width: CGFloat, _ height: CGFloat) -> some View {
        RoundedRectangle(cornerRadius: 4).fill(MfpColor.bgSubtle).frame(width: width, height: height).frame(maxWidth: .infinity)
    }
}

/// As tall as the day summary, not as the block of the skeleton.
private struct EnergySkeleton: View {
    var body: some View {
        MfpSkeleton(label: "") { RoundedRectangle(cornerRadius: MfpRadius.xl).fill(MfpColor.bgSubtle).frame(height: 72) }
    }
}

// MARK: - Error

/// The error of one widget in its own place (RF-INI-RESUMO-007 C01), with its title only where the text does not name it.
private struct PanelError: View {
    let slot: PanelSlot
    let retry: () -> Void

    var body: some View {
        if let (text, tag, title) = message {
            MfpWidget(slot.format) {
                if let title { MfpWidgetHead(title) }
                if slot.format == .rect { MfpWidgetLabel(text) } else { MfpWidgetMeta(text) }
            } foot: {
                MfpButton(T.commonRetry, variant: .text, size: .small, fullWidth: false, action: retry)
            }
            .accessibilityElement(children: .contain)
            .accessibilityIdentifier(tag)
        }
    }

    private var message: (String, String, String?)? {
        switch slot {
        case .diary: (T.homeDiaryLoadError, PanelTags.diary, T.homeWidgetDiary)
        case .menuToday: (T.homeMealLoadError, PanelTags.menuToday, T.homeWidgetMenuToday)
        case .workoutToday: (T.homeWorkoutsLoadError, PanelTags.workoutToday, T.navWorkoutsSection)
        case .fullDay: (T.homeFullDayLoadError, PanelTags.fullDay, nil)
        case .streak: (T.homeStreakLoadError, PanelTags.streak, nil)
        case .menuWeek: (T.homeMealLoadError, PanelTags.menuWeek, T.homeWidgetMenuWeek)
        case .goals: (T.homeGoalsLoadError, PanelTags.goals, nil)
        // The error of today's workout already speaks for both widgets of Workouts, as the prototype draws it.
        case .workoutWeek, .celebration: nil
        }
    }
}
