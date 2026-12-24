import Foundation
import MFPDesignSystem
import MFPNavigation
import SwiftUI

/// Accessibility identifiers of the Home areas (tests, captures and Maestro).
public enum HomeTags {
    public static let loading = "home-loading"
    public static let steps = "home-steps"
    public static let notice = "home-notice"
    public static let meal = "home-meal"
    public static let workout = "home-workout"
    public static let shortcuts = "home-shortcuts"
    public static let assistant = "home-assistant"
}

/// Home (07-inicio, approved Inicio prototype): greeting and date, first steps, notices, next meal, next workout,
/// shortcuts and the assistant's entry. One column up to 840 pt and two from there (a centered 720 pt column with the
/// bar), shortcuts two per row and four from 600 pt, "Atualizar" in the bar from 600 pt (RN-INI-RESUMO-008).
struct HomeView: View {
    @State var model: HomeModel
    let navigator: any Navigator
    let shortcuts: [ShortcutOption]
    let launched: HomeLaunched
    /// Taps on the Home destination already at the root: scroll to the top (RN-APP-NAV-005).
    var reselections: Int = 0

    @State var snackbar = MfpSnackbarCenter()
    @Environment(\.mfpLeadingNavigationWidth) private var leadingNavigation

    var body: some View {
        GeometryReader { geo in
            let window = geo.size.width + leadingNavigation
            let expanded = window >= 840
            let side: CGFloat = expanded ? max(24, (geo.size.width - 720) / 2) : window < 600 ? 16 : 24
            VStack(spacing: 0) {
                topBar(wide: window >= 600).padding(.horizontal, expanded ? side - MfpSpace.s6 : 0)
                if !model.isOnline, let savedAt = model.savedAt {
                    MfpBanner(T.dataOfflineShowing(Self.time(savedAt)), tone: .warning, glyph: MfpGlyph.wifiOff)
                        .padding(.horizontal, side).padding(.vertical, MfpSpace.s2)
                        .accessibilityIdentifier("mfp-offline-banner")
                }
                ScrollViewReader { proxy in
                    ScrollView {
                        HomeBody(model: model, shortcuts: shortcuts, twoColumns: expanded, wideShortcuts: window >= 600, actions: actions)
                            .padding(.horizontal, side).padding(.top, MfpSpace.s2).padding(.bottom, MfpSpace.s4)
                            .id("top")
                    }
                    .onChange(of: reselections) { _, _ in withAnimation { proxy.scrollTo("top", anchor: .top) } }
                }
                .refreshable { await pullToRefresh() }
                .overlay(alignment: .top) {
                    if model.refreshing { MfpProgressBar(T.dataRefreshing, showLabel: false).padding(.horizontal, side) }
                }
            }
            // The prototype's snackbar sits 84 pt above the bottom of the window: above the TabBar on a phone, and as
            // high from 600 pt, where the rail leaves the bottom free. Centered in the window (the prototype's snackbar ignores the rail).
            .overlay {
                Color.clear.mfpSnackbar(snackbar)
                    .padding(.bottom, window >= 600 ? 68 : 0).padding(.leading, -leadingNavigation)
            }
        }
        .background(MfpColor.bgApp)
        .accessibilityAction(named: Text(T.dataRefresh)) { Task { await pullToRefresh() } }
        .onChange(of: model.refreshedCount) { _, _ in AccessibilityNotification.Announcement(T.dataRefreshed).post() }
        .task(id: launched) { await model.start(launched) }
        .task(id: model.withoutFamily) { await model.followFamily() }
        .task {
            // The greeting changes at 5h, 12h and 18h without leaving the screen (RF-INI-RESUMO-001 C06).
            while !Task.isCancelled {
                try? await Task.sleep(for: .seconds(max(60, minutesToNextGreetingChange(model.now) * 60)))
                model.tick()
            }
        }
    }

    private var name: String { firstName(model.context.value?.displayName ?? model.sessionName ?? "") }

    private var greeting: String {
        guard !name.isEmpty else { return T.homeTitle }
        return switch greetingPeriod(model.now) {
        case .morning: T.homeGreetingMorning(name)
        case .afternoon: T.homeGreetingAfternoon(name)
        case .evening: T.homeGreetingEvening(name)
        }
    }

    private func topBar(wide: Bool) -> some View {
        MfpTopBar(greeting, overline: Self.longDate(model.now.date), large: true, actions: {
            if wide, model.context.value != nil { MfpIconButton(T.dataRefresh, glyph: MfpGlyph.refresh) { Task { await pullToRefresh() } } }
            if !name.isEmpty {
                Button { navigator.go(to: .account) } label: { MfpAvatar(name, size: .small) }
                    .buttonStyle(.plain)
                    .frame(width: 48, height: 48)
                    // The 32 pt avatar ends at the content's edge, as in the prototype; the 48 pt target goes past it.
                    .padding(.trailing, -8)
                    .accessibilityLabel(T.profileTitle)
            }
        })
    }

    private var actions: HomeActions {
        HomeActions(
            navigate: { navigator.go(to: $0) },
            retry: { Task { await model.retry() } },
            dismissNotice: { model.dismissNotice($0) },
            dismissSteps: { model.dismissSteps() },
            offlineAction: { snackbar.show(MfpSnackbarMessage(T.dataOfflineAction)) },
            isOnline: model.isOnline)
    }

    /// Offline, the screen says it cannot and shows when the data is from (RF-APP-DADOS-003 C03).
    private func pullToRefresh() async {
        guard model.isOnline else { snackbar.show(MfpSnackbarMessage(T.dataOfflinePull(Self.time(model.savedAt)))); return }
        await model.refresh()
    }

    /// Time of the stored data, in the app language's format (18:42 in Portuguese, 6:42 PM in English).
    static func time(_ date: Date?) -> String {
        date.map { $0.formatted(Date.FormatStyle(date: .omitted, time: .shortened).locale(locale)) } ?? ""
    }

    /// "Terça-feira, 8 de dezembro" in the app language (RN-INI-RESUMO-001).
    static func longDate(_ date: LocalDate) -> String {
        let weekday = Self.weekdayName(date)
        let month = Self.monthName(date.month)
        let text = T.portuguese ? "\(weekday), \(date.day) de \(month)" : "\(weekday), \(month) \(date.day)"
        return text.prefix(1).uppercased() + text.dropFirst()
    }

    static var locale: Locale { Locale(identifier: T.portuguese ? "pt_BR" : "en_US") }

    static func weekdayName(_ date: LocalDate) -> String {
        // ISO weekday 1 = Monday; `standaloneWeekdaySymbols` starts on Sunday.
        var calendar = Calendar(identifier: .gregorian)
        calendar.locale = locale
        return calendar.standaloneWeekdaySymbols[date.weekday % 7]
    }

    static func monthName(_ month: Int) -> String {
        var calendar = Calendar(identifier: .gregorian)
        calendar.locale = locale
        return calendar.standaloneMonthSymbols[month - 1]
    }
}

/// Who the Home talks to when the member acts.
struct HomeActions {
    var navigate: (Route) -> Void
    var retry: () -> Void
    var dismissNotice: (String) -> Void
    var dismissSteps: () -> Void
    /// An action that changes family data, offline (RF-INI-RESUMO-007 C04).
    var offlineAction: () -> Void
    var isOnline: Bool
}

private struct HomeBody: View {
    let model: HomeModel
    let shortcuts: [ShortcutOption]
    let twoColumns: Bool
    let wideShortcuts: Bool
    let actions: HomeActions

    var body: some View {
        switch model.context {
        case .loading:
            // The places of the cards, in the grid of the screen, and the assistant's entry across it.
            VStack(spacing: MfpSpace.s4) {
                if twoColumns {
                    HStack(alignment: .top, spacing: MfpSpace.s4) {
                        VStack(spacing: MfpSpace.s4) { Placeholder(height: 168); Placeholder(height: 76) }
                        Placeholder(height: 76)
                    }
                } else {
                    Placeholder(height: 168); Placeholder(height: 76); Placeholder(height: 76)
                }
                Placeholder(height: 52)
            }
            .accessibilityElement(children: .ignore)
            .accessibilityLabel(T.homeLoading)
            .accessibilityIdentifier(HomeTags.loading)
        case .failed:
            CardError(text: T.homeError, retry: actions.retry)
        case .ready:
            VStack(alignment: .leading, spacing: MfpSpace.s4) {
                let cards = self.cards
                if twoColumns {
                    ForEach(Array(stride(from: 0, to: cards.count, by: 2)), id: \.self) { i in
                        HStack(alignment: .top, spacing: MfpSpace.s4) {
                            cards[i].frame(maxWidth: .infinity, alignment: .top)
                            if i + 1 < cards.count { cards[i + 1].frame(maxWidth: .infinity, alignment: .top) } else { Color.clear.frame(maxWidth: .infinity, maxHeight: 0) }
                        }
                    }
                } else {
                    ForEach(cards.indices, id: \.self) { cards[$0] }
                }
                if !shortcuts.isEmpty { Shortcuts(shortcuts: shortcuts, wide: wideShortcuts, navigate: actions.navigate) }
                if model.launched.assistant { AssistantEntry { actions.navigate(.assistant) } }
            }
        }
    }

    private var cards: [AnyView] {
        [stepsCard, noticesCard, mealCard, workoutCard].compactMap { $0 }
    }

    /// RF-INI-PASSOS-001 to -003.
    private var stepsCard: AnyView? {
        switch model.steps {
        case .failed: return AnyView(CardError(text: T.homeStepsLoadError, retry: actions.retry))
        case .loading: return AnyView(Placeholder(height: 76))
        case .ready(let steps):
            guard let steps else { return nil }
            return AnyView(MfpCard {
                HStack {
                    MfpCardHeader(T.homeStepsTitle, display: true)
                    Spacer(minLength: MfpSpace.s2)
                    MfpButton(T.homeDismiss, variant: .text, size: .small, fullWidth: false, action: actions.dismissSteps)
                }
                VStack(spacing: 0) {
                    let pending = steps.filter { !$0.done }
                    ForEach(Array(pending.enumerated()), id: \.offset) { i, item in
                        if i > 0 { MfpListDivider() }
                        Button { actions.navigate(Self.route(item.step)) } label: {
                            MfpListItem(Self.label(item.step), compact: true, divided: true, chevron: true)
                        }
                        .buttonStyle(.plain)
                    }
                }
                .mfpDividedList()
            }
            .accessibilityIdentifier(HomeTags.steps))
        }
    }

    /// RF-INI-RESUMO-002: the top of the stack; its action opens a screen that changes family data (offline it explains).
    private var noticesCard: AnyView? {
        switch model.notices {
        case .failed: return AnyView(CardError(text: T.homeNoticesLoadError, retry: actions.retry))
        case .loading: return AnyView(Placeholder(height: 168))
        case .ready(let notices):
            guard let top = notices.first else { return nil }
            let (title, action, route, familyData): (String, String, Route, Bool) = switch top {
            case .failedInvite(let i): (T.homeNoticeFailedInvite(i.invitedName), T.homeNoticeFailedInviteAction, .familyMember(id: i.targetMemberId), false)
            case .draftMenu: (T.homeNoticeDraftMenu, T.homeNoticeDraftMenuAction, .menu, true)
            case .noMenu: (T.homeNoticeNoMenu, T.homeNoticeNoMenuAction, .menu, true)
            }
            let overline: String? = switch top {
            case _ where notices.count > 1: T.homeNoticePosition(1, notices.count)
            case .draftMenu(_, let week), .noMenu(let week): T.homeNoticeMenuWeek(Self.weekRange(week))
            default: nil
            }
            return AnyView(MfpCard(.brand) {
                // mfp-card__overline and the title 4 pt below it.
                VStack(alignment: .leading, spacing: 4) {
                    if let overline {
                        Text(overline.uppercased()).font(MfpFont.badge).tracking(0.6).foregroundStyle(MfpColor.textOnBrand)
                    }
                    MfpParagraph(title, .serif, size: 20, style: .title3, lineHeight: 1.25, color: MfpColor.textOnBrand)
                        .accessibilityAddTraits(.isHeader)
                }
                HStack(spacing: MfpSpace.s2) {
                    MfpButton(action, variant: .onBrandSecondary, fullWidth: false) {
                        if familyData && !actions.isOnline { actions.offlineAction() } else { actions.navigate(route) }
                    }
                    MfpButton(T.homeDismiss, variant: .onBrandText, fullWidth: false) { actions.dismissNotice(top.key) }
                }
                .padding(.top, MfpSpace.s2)
            }
            .accessibilityIdentifier(HomeTags.notice))
        }
    }

    /// RF-INI-RESUMO-003.
    private var mealCard: AnyView? {
        switch model.meal {
        case .failed: return AnyView(CardError(text: T.homeMealLoadError, retry: actions.retry))
        case .loading: return AnyView(Placeholder(height: 76))
        case .ready(let next):
            guard let next else { return nil }
            let label = Self.mealLabel(next.meal.slot)
            let overline = next.tomorrow ? "\(label) · \(T.nutritionTomorrow)" : label
            return AnyView(Button { actions.navigate(.menu) } label: {
                MfpCard {
                    HStack(spacing: MfpSpace.s3) {
                        MfpListItemIcon(path: MfpGlyph.food, module: .alimentacao)
                        CardTitle(next.meal.recipeName, overline: T.homeNextMeal(overline))
                        if next.draft { MfpBadge(T.menuStatusDraft, tone: .warning) }
                    }
                }
            }
            .buttonStyle(.plain)
            .accessibilityIdentifier(HomeTags.meal))
        }
    }

    /// RF-INI-RESUMO-004.
    private var workoutCard: AnyView? {
        switch model.workout {
        case .failed: return AnyView(CardError(text: T.homeWorkoutLoadError, retry: actions.retry))
        case .loading: return AnyView(Placeholder(height: 76))
        case .ready(let next):
            guard let next else { return nil }
            return AnyView(Button { actions.navigate(.workouts) } label: {
                MfpCard {
                    HStack(spacing: MfpSpace.s3) {
                        MfpListItemIcon(path: MfpGlyph.health, module: .saude)
                        CardTitle(next.name, overline: Self.workoutWhen(next))
                    }
                }
            }
            .buttonStyle(.plain)
            .accessibilityIdentifier(HomeTags.workout))
        }
    }

    static func label(_ step: FirstStep) -> String {
        switch step {
        case .addMembers: T.homeStepAddMembers
        case .firstRecipe: T.homeStepFirstRecipe
        case .firstWorkout: T.homeStepFirstWorkout
        case .talkToAssistant: T.homeStepTalkToAssistant
        }
    }

    static func route(_ step: FirstStep) -> Route {
        switch step {
        case .addMembers: .family
        case .firstRecipe: .recipeCreate
        case .firstWorkout: .workouts
        case .talkToAssistant: .assistant
        }
    }

    static func mealLabel(_ slot: MealSlot) -> String {
        switch slot {
        case .breakfast: T.nutritionBreakfast
        case .lunch: T.nutritionLunch
        case .afternoonSnack: T.nutritionAfternoonSnack
        case .dinner: T.nutritionDinner
        case .lateSnack: T.nutritionLateSnack
        }
    }

    static func workoutWhen(_ w: NextWorkout) -> String {
        let day: String = switch w.day {
        case nil: ""
        case .today: T.nutritionToday
        case .tomorrow: T.nutritionTomorrow
        case .onDate(let d): HomeView.weekdayName(d)
        }
        let when = [day, w.time ?? ""].filter { !$0.isEmpty }.joined(separator: " ")
        return when.isEmpty ? String(T.workoutsNextWorkout("").dropLast(3)) : T.workoutsNextWorkout(when)
    }

    static func weekRange(_ start: LocalDate) -> String {
        let end = start.adding(days: 6)
        return start.month == end.month
            ? T.menuRangeSameMonth("\(start.day)", "\(end.day)", HomeView.monthName(end.month))
            : T.menuRangeTwoMonths("\(start.day)", HomeView.monthName(start.month), "\(end.day)", HomeView.monthName(end.month))
    }
}

/// mfp-card__overline and mfp-card__title (4 pt apart), with the browser's line breaks: the overline keeps " ·" with
/// the word before it, and the title breaks greedily (`MfpParagraph`), as in the prototype.
private struct CardTitle: View {
    let title: String
    let overline: String
    init(_ title: String, overline: String) { self.title = title; self.overline = overline }
    var body: some View {
        VStack(alignment: .leading, spacing: 4) {
            Text(overline.uppercased().replacingOccurrences(of: " · ", with: "\u{00A0}· "))
                .font(MfpFont.badge).tracking(0.6).foregroundStyle(MfpColor.textSecondary)
            MfpParagraph(title, .sans(.bold), size: 17, style: .headline, lineHeight: 1.3)
        }
        .frame(maxWidth: .infinity, alignment: .leading)
        .accessibilityElement(children: .combine)
    }
}

private struct Placeholder: View {
    let height: CGFloat
    var body: some View {
        RoundedRectangle(cornerRadius: 20).fill(MfpColor.bgSubtle).frame(maxWidth: .infinity).frame(height: height)
            .accessibilityHidden(true)
    }
}

/// The card's error in its own place, with "Tentar de novo" (RF-INI-RESUMO-007 C01).
private struct CardError: View {
    let text: String
    let retry: () -> Void
    var body: some View {
        MfpBanner(text, tone: .danger, actions: {
            MfpButton(T.commonRetry, variant: .text, size: .small, fullWidth: false, action: retry)
        })
    }
}

/// RF-INI-ATALHO-001: two per row on a phone, four from 600 pt.
private struct Shortcuts: View {
    let shortcuts: [ShortcutOption]
    let wide: Bool
    let navigate: (Route) -> Void

    var body: some View {
        let perRow = wide ? 4 : 2
        VStack(alignment: .leading, spacing: MfpSpace.s3) {
            Text(T.homeShortcutsTitle).font(MfpFont.title).foregroundStyle(MfpColor.textPrimary).accessibilityAddTraits(.isHeader)
            ForEach(Array(stride(from: 0, to: shortcuts.count, by: perRow)), id: \.self) { start in
                HStack(spacing: MfpSpace.s3) {
                    ForEach(shortcuts[start..<min(start + perRow, shortcuts.count)]) { s in
                        Button { navigate(s.route) } label: {
                            MfpCard {
                                MfpListItemIcon(path: Self.glyph(s), module: Self.module(s.destination))
                                Text(Self.label(s)).font(MfpFont.title).foregroundStyle(MfpColor.textPrimary)
                            }
                            .frame(maxWidth: .infinity, alignment: .leading)
                        }
                        .buttonStyle(.plain)
                    }
                    ForEach(0..<(perRow - min(perRow, shortcuts.count - start)), id: \.self) { _ in Color.clear.frame(maxWidth: .infinity, maxHeight: 0) }
                }
            }
        }
        .accessibilityIdentifier(HomeTags.shortcuts)
    }

    static func label(_ s: ShortcutOption) -> String {
        switch s.section {
        case .menu: T.navMenuSection
        case .diary: T.navDiary
        case .recipes: T.homeRecipes
        case .foods: T.homeFoods
        case .workouts: T.navWorkoutsSection
        case .goals: T.homeGoals
        case .measurements: T.navMeasurements
        default:
            switch s.destination {
            case .nutrition: T.navMenu
            case .health: T.navWorkouts
            case .assistant: T.navAssistant
            default: T.navFamily
            }
        }
    }

    static func glyph(_ s: ShortcutOption) -> String {
        if s.section == .measurements { return MfpGlyph.measurements }
        return switch s.destination {
        case .nutrition: MfpGlyph.food
        case .health: MfpGlyph.health
        case .assistant: MfpGlyph.assistant
        default: MfpGlyph.family
        }
    }

    static func module(_ d: MFPNavigation.Tab) -> MfpModule? {
        switch d {
        case .nutrition: .alimentacao
        case .health: .saude
        case .assistant: .assistente
        default: nil
        }
    }
}

/// RF-INI-RESUMO-005: the assistant's entry, as the Composer `--entry` (opens the Assistant).
private struct AssistantEntry: View {
    let open: () -> Void
    var body: some View {
        Button(action: open) {
            HStack(spacing: MfpSpace.s2) {
                StrokeGlyph(MfpGlyph.assistant).frame(width: 20, height: 20).foregroundStyle(MfpColor.moduleAssistenteFg)
                Text(T.homeAssistantEntry).font(MfpFont.body).foregroundStyle(MfpColor.textSecondary)
                    .frame(maxWidth: .infinity, alignment: .leading)
                ZStack {
                    Circle().fill(MfpColor.actionPrimaryBg)
                    StrokeGlyph(MfpGlyph.arrowUp).frame(width: 20, height: 20).foregroundStyle(MfpColor.actionPrimaryFg)
                }
                .frame(width: 44, height: 44)
                .accessibilityHidden(true)
            }
            .padding(.leading, MfpSpace.s4).padding(.trailing, MfpSpace.s1).padding(.vertical, MfpSpace.s1)
            .frame(minHeight: 52)
            .background(MfpColor.bgSurface, in: Capsule())
            .overlay(RoundedRectangle(cornerRadius: 999, style: .circular).strokeBorder(MfpColor.borderControl, lineWidth: 1.5))
            .contentShape(Capsule())
        }
        .buttonStyle(.plain)
        .padding(.vertical, MfpSpace.s2)
        .accessibilityIdentifier(HomeTags.assistant)
    }
}
