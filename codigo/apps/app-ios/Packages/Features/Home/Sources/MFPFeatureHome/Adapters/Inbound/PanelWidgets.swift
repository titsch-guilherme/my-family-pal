import Foundation
import MFPDesignSystem
import MFPNavigation
import SwiftUI

// Widgets of the Home panel (approved prototype InicioPainel). Each one receives what its rule worked out
// (Domain/PanelRules.swift) and opens the screen of the module that owns the data (RN-INI-RESUMO-009).

/// Accessibility identifiers of the widgets (tests, captures and Maestro), the same as Android's.
public enum PanelTags {
    public static let energy = "panel-energy"
    public static let diary = "panel-diary"
    public static let menuToday = "panel-menu-today"
    public static let workoutToday = "panel-workout-today"
    public static let celebration = "panel-celebration"
    public static let fullDay = "panel-full-day"
    public static let streak = "panel-streak"
    public static let menuWeek = "panel-menu-week"
    public static let workoutWeek = "panel-workout-week"
    public static let goals = "panel-goals"
}

private enum PanelIcon {
    static let food = MfpWidgetIcon.stroke(MfpGlyph.food), health = MfpWidgetIcon.stroke(MfpGlyph.health)
    static let today = MfpWidgetIcon.stroke("M6 4h12a2 2 0 0 1 2 2v13a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zM8 2v4M16 2v4M4 10h16")
    static let week = MfpWidgetIcon.stroke("M5 4h14a2 2 0 0 1 2 2v13a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zM8 2v4M16 2v4M3 10h18M8 14h2M14 14h2M8 17h2")
    static let fullDay = MfpWidgetIcon.stroke("M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0zM8 12l3 3 5-6")
    static let bars = MfpWidgetIcon.stroke("M4 20V10M10 20V4M16 20v-7M22 20H2")
    static let goal = MfpWidgetIcon.stroke("M20 12a8 8 0 1 1-16 0 8 8 0 0 1 16 0zM16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0zM12 12h.01")
}

// MARK: - Texts

enum PanelText {
    /// "1.240" / "1,240": calories and counts, without decimals.
    static func whole(_ n: Double) -> String { Int(n.rounded()).formatted(.number.locale(HomeView.locale)) }
    static func whole(_ n: Int) -> String { n.formatted(.number.locale(HomeView.locale)) }

    /// Title and state of a widget in one sentence for VoiceOver.
    static func sentence(_ parts: String?...) -> String { sentence(parts) }
    static func sentence(_ parts: [String?]) -> String { parts.compactMap { $0 }.filter { !$0.isEmpty }.joined(separator: ", ") }

    static func dayInitial(_ date: LocalDate) -> String {
        var calendar = Calendar(identifier: .gregorian)
        calendar.locale = HomeView.locale
        return calendar.veryShortStandaloneWeekdaySymbols[date.weekday % 7]
    }

    /// "7 a 13 de dezembro" / "December 7 to 13".
    static func weekRange(_ start: LocalDate) -> String {
        let end = start.adding(days: 6)
        return start.month == end.month
            ? T.homeMenuWeekRange(HomeView.monthName(start.month), "\(start.day)", "\(end.day)")
            : T.homeMenuWeekRangeTwoMonths(HomeView.monthName(start.month), "\(start.day)", HomeView.monthName(end.month), "\(end.day)")
    }

    static func meal(_ slot: MealSlot) -> String {
        switch slot {
        case .breakfast: T.nutritionBreakfast
        case .lunch: T.nutritionLunch
        case .afternoonSnack: T.nutritionAfternoonSnack
        case .dinner: T.nutritionDinner
        case .lateSnack: T.nutritionLateSnack
        }
    }

    /// Names that fit the row of today's meals.
    static func mealShort(_ slot: MealSlot) -> String {
        switch slot {
        case .breakfast: T.homeMenuBreakfastShort
        case .afternoonSnack: T.homeMenuSnackShort
        default: meal(slot)
        }
    }

    private static func mealItem(_ slot: MealSlot) -> String {
        switch slot {
        case .breakfast: T.homeFullDayItemBreakfast
        case .lunch: T.homeFullDayItemLunch
        case .afternoonSnack: T.homeFullDayItemAfternoonSnack
        case .dinner: T.homeFullDayItemDinner
        case .lateSnack: T.homeFullDayItemLateSnack
        }
    }

    /// "Falta o jantar e o treino": what the day of whoever is using the app still asks (RN-INI-PAINEL-008).
    static func missing(_ day: DayProgress, training: Bool) -> String {
        if day.complete { return T.homeFullDayDone }
        let meals = day.missingMeals.isEmpty ? day.missingAnyMeals : day.missingMeals.count
        let workout: String? = day.missingWorkout ? (training ? T.homeFullDayItemFinishWorkout : T.homeFullDayItemWorkout) : nil
        if meals > 1 {
            if workout != nil { return T.homeFullDayMissingMealsAndWorkout(whole(meals)) }
            return day.done == 0 && day.missingMeals.isEmpty ? T.homeFullDayLogMeals(whole(meals)) : T.homeFullDayMissingMeals(whole(meals))
        }
        let meal: String? = meals == 0 ? nil : day.missingMeals.first.map(mealItem) ?? T.homeMemberMealsOne
        if let meal, let workout { return T.homeFullDayMissingTwo(meal, workout) }
        return T.homeFullDayMissingOne(meal ?? workout ?? T.homeFullDayItemWorkout)
    }

    static func days(_ n: Int) -> String { n == 1 ? T.homeStreakDay : T.homeStreakDays(whole(n)) }

    /// Second line of the streak: today done, what comes next or, at zero, the record (never a reproach).
    static func streak(_ streak: Streak, best: Int) -> String {
        if streak.todayComplete { return T.homeStreakToday }
        if streak.days > 0 || best == 1 { return T.homeStreakNext(whole(streak.days + 1)) }
        return best > 0 ? T.homeStreakRecord(whole(best)) : T.homeStreakFirst
    }

    /// The catalog sentence with its number in the display font ("Restam 860 kcal").
    static func strong(_ text: String, number: String) -> AttributedString {
        guard let at = text.range(of: number) else { return AttributedString(text) }
        // The plus of "Acima +150 kcal" belongs to the number.
        let plus = at.lowerBound > text.startIndex && text[text.index(before: at.lowerBound)] == "+"
        let from = plus ? text.index(before: at.lowerBound) : at.lowerBound
        return AttributedString(String(text[..<from])) + MfpEnergySummaryCompact.strong(String(text[from..<at.upperBound])) + AttributedString(String(text[at.upperBound...]))
    }
}

/// The avatar of a member keeps its tone on every screen, and the ring and dots take the colour of that tone.
private func tone(_ member: PanelMember) -> Int { MfpAvatar.tone(for: member.memberId) }

// MARK: - Today

/// RF-INI-PAINEL-011: only the numbers of whoever is using the app; without a calorie target it does not show.
struct EnergyWidget: View {
    let me: String
    let nutrition: HomeNutritionSummary
    let navigate: (Route) -> Void

    var body: some View {
        if let energy = energyToday(me: me, nutrition: nutrition), let today = nutrition.of(me)?.today {
            let left = PanelText.whole(energy.differenceKcal)
            Button { navigate(.diary) } label: {
                MfpEnergySummaryCompact(
                    label: "", progress: energy.consumedKcal / energy.targetKcal,
                    main: PanelText.strong(energy.over ? T.homeEnergyOver(left) : T.homeEnergyRemaining(left), number: left),
                    sub: T.homeEnergyOf(PanelText.whole(energy.consumedKcal), PanelText.whole(energy.targetKcal)), over: energy.over,
                    macros: [macro(.carbs, T.nutritionCarbs, today.carbs), macro(.protein, T.nutritionProtein, today.protein), macro(.fat, T.nutritionFat, today.fat)],
                    corner: MfpRadius.xl)
                    .accessibilityElement(children: .ignore)
                    .contentShape(.rect(cornerRadius: MfpRadius.xl))
            }
            .buttonStyle(.plain)
            .accessibilityLabel(energy.over ? T.homeEnergyOverLabel(left) : T.homeEnergyRemainingLabel(left))
            .accessibilityIdentifier(PanelTags.energy)
        }
    }

    private func macro(_ kind: MfpMacroBar.Kind, _ name: String, _ m: MacroToday) -> MfpEnergyMacro {
        let target = m.targetG ?? 0
        return MfpEnergyMacro(kind, label: name, text: "", percent: target > 0 ? Int((m.consumedG / target * 100).rounded()) : 0, description: "", short: String(name.prefix(1)))
    }
}

/// RF-INI-PAINEL-002: one ring per member; each opens that member's diary.
struct DiaryWidget: View {
    let rings: [DiaryRing]
    let empty: Bool
    let navigate: (Route) -> Void

    var body: some View {
        if empty {
            MfpWidget(.rect, label: PanelText.sentence(T.homeWidgetDiary, T.homeDiaryEmpty, T.homeDiaryEmptyAction), module: .alimentacao, empty: true,
                      action: { navigate(.diary) }) {
                MfpWidgetHead(T.homeWidgetDiary, icon: PanelIcon.food)
                MfpWidgetLabel(T.homeDiaryEmpty)
                MfpWidgetMeta(T.homeDiaryEmptyBody)
            } foot: { MfpWidgetAction(T.homeDiaryEmptyAction) }
            .accessibilityIdentifier(PanelTags.diary)
        } else {
            MfpWidget(.rect, module: .alimentacao, done: diaryDone(rings)) {
                MfpWidgetHead(T.homeWidgetDiary, icon: PanelIcon.food)
                MfpWidgetMembers(rings.map(Self.member)) { navigate(.memberDiary(memberId: $0.id)) }
            }
            .accessibilityElement(children: .contain)
            .accessibilityIdentifier(PanelTags.diary)
        }
    }

    static func member(_ r: DiaryRing) -> MfpWidgetMember {
        let name = r.member.displayName
        let reading = r.targetKcal.map { T.homeMemberCaloriesLabel(name, PanelText.whole(r.consumedKcal), PanelText.whole($0)) }
            ?? T.homeMemberMealsLabel(name, PanelText.whole(r.loggedMeals), PanelText.whole(r.mealsOfDay))
        let meta = r.targetKcal == nil ? (r.loggedMeals == 1 ? T.homeMemberMealsOne : T.homeMemberMeals(PanelText.whole(r.loggedMeals)))
            : r.progress >= 1 ? T.homeMemberTargetReached : "\(Int((r.progress * 100).rounded()))%"
        return MfpWidgetMember(id: r.member.memberId, name: name, tone: tone(r.member), progress: r.progress, meta: meta,
                               label: r.dayComplete ? T.homeMemberDayComplete(reading) : reading, done: r.dayComplete)
    }
}

/// The current week has no menu; `generate` opens the menu or, offline, says why it cannot (RF-INI-RESUMO-007 C04).
private struct NoMenuWidget: View {
    let title: String, icon: MfpWidgetIcon
    let generate: () -> Void
    var body: some View {
        MfpWidget(.rect, label: PanelText.sentence(title, T.homeMenuEmpty, T.homeNoticeNoMenuAction), module: .alimentacao, empty: true, action: generate) {
            MfpWidgetHead(title, icon: icon)
            MfpWidgetLabel(T.homeMenuEmpty)
        } foot: { MfpWidgetAction(T.homeNoticeNoMenuAction) }
    }
}

/// Head of a menu widget; a draft says so (DEC-319).
private struct MenuHead: View {
    let title: String, icon: MfpWidgetIcon, draft: Bool
    var body: some View {
        MfpWidgetHead(title, icon: icon) { if draft { MfpBadge(T.menuStatusDraft, tone: .warning) } }
    }
}

/// RF-INI-PAINEL-003.
struct TodayMenuWidget: View {
    let menu: TodayMenu?
    let navigate: (Route) -> Void
    let generate: () -> Void

    var body: some View {
        Group {
            if let menu {
                let next = menu.next.map { n in
                    let meal = PanelText.meal(n.meal.slot)
                    return T.homeMenuNext(n.tomorrow ? "\(meal) · \(T.nutritionTomorrow)" : meal, n.meal.recipeName)
                }
                MfpWidget(.rect, label: PanelText.sentence(T.homeWidgetMenuToday, menu.draft ? T.menuStatusDraft : nil, next), module: .alimentacao,
                          action: { navigate(.menuToday) }) {
                    MenuHead(title: T.homeWidgetMenuToday, icon: PanelIcon.today, draft: menu.draft)
                    if let next { MfpWidgetLabel(next) }
                    if !menu.meals.isEmpty { MfpWidgetMeals(menu.meals.map(Self.meal)) }
                }
            } else {
                NoMenuWidget(title: T.homeWidgetMenuToday, icon: PanelIcon.today, generate: generate)
            }
        }
        .accessibilityIdentifier(PanelTags.menuToday)
    }

    private static func meal(_ m: TodayMenu.Meal) -> MfpWidgetMeal {
        let state: MfpWidgetMeal.State = switch m.state { case .past: .past; case .next: .next; case .later: .later }
        return MfpWidgetMeal(meal: PanelText.mealShort(m.slot), dish: m.recipeName, state: state)
    }
}

/// RF-INI-PAINEL-004.
struct TodayWorkoutWidget: View {
    let workouts: TodayWorkouts?
    let navigate: (Route) -> Void

    var body: some View {
        Group {
            if let workouts {
                let here = workouts.inProgress.flatMap { $0.here ? $0 : nil }
                let items = workouts.rows.map(Self.item)
                let label = PanelText.sentence([T.homeWidgetWorkoutToday, Self.summary(workouts)] + items.map { "\($0.name) \($0.state)" } + [here == nil ? nil : T.homeWorkoutResume])
                let content = Group {
                    MfpWidgetHead(T.homeWidgetWorkoutToday, icon: PanelIcon.health)
                    MfpWidgetLabel(Self.summary(workouts))
                    MfpWidgetList(items)
                }
                if let here {
                    MfpWidget(.rect, label: label, module: .saude, action: { navigate(.workoutInProgress(workoutId: here.workoutId)) }) { content } foot: {
                        MfpWidgetAction(T.homeWorkoutResume, primary: true)
                    }
                } else {
                    MfpWidget(.rect, label: label, module: .saude, done: workouts.total > 0 && workouts.done == workouts.total, action: { navigate(.workouts) }) { content }
                }
            } else {
                MfpWidget(.rect, label: PanelText.sentence(T.homeWidgetWorkoutToday, T.homeWorkoutNoPlan, T.homeWorkoutCreatePlan), module: .saude, empty: true,
                          action: { navigate(.workouts) }) {
                    MfpWidgetHead(T.homeWidgetWorkoutToday, icon: PanelIcon.health)
                    MfpWidgetLabel(T.homeWorkoutNoPlan)
                } foot: { MfpWidgetAction(T.homeWorkoutCreatePlan) }
            }
        }
        .accessibilityIdentifier(PanelTags.workoutToday)
    }

    static func summary(_ w: TodayWorkouts) -> String {
        if w.inProgress != nil { return T.homeWorkoutOngoing }
        if w.total == 0 { return T.homeWorkoutStateRest.prefix(1).uppercased(with: HomeView.locale) + T.homeWorkoutStateRest.dropFirst() }
        return w.total == 1 ? T.homeWorkoutsDoneOne(PanelText.whole(w.done)) : T.homeWorkoutsDone(PanelText.whole(w.done), PanelText.whole(w.total))
    }

    private static func item(_ r: TodayWorkouts.Row) -> MfpWidgetListItem {
        let state = switch r.state {
        case .done: T.homeWorkoutStateDone
        case .rest, .noPlan: T.homeWorkoutStateRest
        case .inProgress: T.homeWorkoutStateOngoing
        case .scheduled: r.time ?? T.homeWorkoutStateToday
        }
        return MfpWidgetListItem(id: r.member.memberId, name: r.member.displayName, tone: tone(r.member), state: state, done: r.state == .done)
    }
}

// MARK: - Streak

/// RF-INI-PAINEL-007: what the day of whoever is using the app still asks.
struct FullDayWidget: View {
    let day: DayProgress
    let training: Bool
    let navigate: (Route) -> Void
    var body: some View {
        let count = T.homeFullDayCount(PanelText.whole(day.done), PanelText.whole(day.total))
        let missing = PanelText.missing(day, training: training)
        MfpWidget(.circle, label: PanelText.sentence(T.homeWidgetFullDay, count, missing), done: day.complete,
                  progress: day.total > 0 ? Double(day.done) / Double(day.total) : 0, action: { navigate(.diary) }) {
            MfpWidgetHead(T.homeWidgetFullDay, icon: PanelIcon.fullDay)
            MfpWidgetValue(count)
            MfpWidgetMeta(missing)
        }
        .accessibilityIdentifier(PanelTags.fullDay)
    }
}

/// RF-INI-PAINEL-008: seven days fill the ring.
struct StreakWidget: View {
    let streak: Streak
    let best: Int
    let familyDays: Int
    let navigate: (Route) -> Void
    var body: some View {
        let days = PanelText.days(streak.days), text = PanelText.streak(streak, best: best)
        // A family that never completed a day has no week to tell yet.
        let family = best > 0 ? T.homeStreakFamily(PanelText.whole(familyDays)) : nil
        MfpWidget(.circle, label: PanelText.sentence(T.homeWidgetStreak, days, text, family), done: streak.todayComplete, progress: Double(streak.days) / 7,
                  streak: streak.todayComplete ? .on : .off, action: { navigate(.diary) }) {
            MfpWidgetHead(T.homeWidgetStreak, icon: .flame)
            MfpWidgetValue(days)
            MfpWidgetMeta(text)
            if let family { MfpWidgetMeta(family, strong: true) }
        }
        .accessibilityIdentifier(PanelTags.streak)
    }
}

/// RF-INI-PAINEL-007 C04. `workout`: the day asked for a workout. The first day without one has no sentence.
struct CelebrationWidget: View {
    let days: Int
    let workout: Bool
    var body: some View {
        let text: String? = days > 1 ? (workout ? T.homeCelebrateBody(PanelText.whole(days)) : T.homeCelebrateBodyMeals(PanelText.whole(days))) : workout ? T.homeCelebrateBodyOne : nil
        MfpWidgetCelebrate(T.homeCelebrateTitle, body: text).accessibilityIdentifier(PanelTags.celebration)
    }
}

// MARK: - Week

/// RF-INI-PAINEL-012.
struct MenuWeekWidget: View {
    let week: MenuWeek?
    let navigate: (Route) -> Void
    let generate: () -> Void

    var body: some View {
        Group {
            if let week {
                let range = PanelText.weekRange(week.weekStart)
                let count = T.homeMenuWeekLogged(PanelText.whole(week.logged), PanelText.whole(week.total))
                let dishes = [week.tomorrowLunch.map { "\(T.nutritionLunch) \($0)" }, week.tomorrowDinner.map { "\(T.nutritionDinner) \($0)" }].compactMap { $0 }
                let tomorrow = dishes.isEmpty ? nil : T.homeMenuWeekTomorrow(dishes.joined(separator: " · "))
                MfpWidget(.rect, label: PanelText.sentence(T.homeWidgetMenuWeek, week.draft ? T.menuStatusDraft : nil, range, count, tomorrow), module: .alimentacao,
                          action: { navigate(.menu) }) {
                    MenuHead(title: T.homeWidgetMenuWeek, icon: PanelIcon.week, draft: week.draft)
                    MfpWidgetLabel(AttributedString("\(range) · ") + MfpWidgetLabel.strong(count))
                    MfpWidgetPlan(week.days.map { MfpWidgetPlanDay(initial: PanelText.dayInitial($0.date), logged: $0.meals.map(\.logged), today: $0.today) })
                    if let tomorrow { MfpWidgetMeta(tomorrow) }
                }
            } else {
                NoMenuWidget(title: T.homeWidgetMenuWeek, icon: PanelIcon.week, generate: generate)
            }
        }
        .accessibilityIdentifier(PanelTags.menuWeek)
    }
}

/// RF-INI-PAINEL-005: a dot per member who trained on the day.
struct TrainingWeekWidget: View {
    let week: TrainingWeek
    let today: LocalDate
    let navigate: (Route) -> Void
    var body: some View {
        let none = week.total == 0
        let value = none ? "0" : week.total == 1 ? T.homeWorkoutWeekCountOne : T.homeWorkoutWeekCount(PanelText.whole(week.total))
        let meta = none ? T.homeWorkoutWeekEmpty : T.homeWorkoutWeekThis
        MfpWidget(.square, label: PanelText.sentence(T.homeWidgetWorkoutWeek, none ? meta : "\(value) \(meta)"), module: .saude, empty: none, art: false, action: { navigate(.workouts) }) {
            MfpWidgetHead(T.homeWidgetWorkoutWeek, icon: PanelIcon.bars)
            MfpWidgetValue(value)
            MfpWidgetMeta(meta)
        } foot: {
            MfpWidgetWeek(week.days.map { MfpWidgetWeekDay(initial: PanelText.dayInitial($0.date), tones: $0.members.map(tone), today: $0.date == today) })
        }
        .accessibilityIdentifier(PanelTags.workoutWeek)
    }
}

/// RF-INI-PAINEL-006: the goal of whoever is using the app or, without one, another member's, with their avatar.
struct GoalsWidget: View {
    let goal: GoalWidget?
    let navigate: (Route) -> Void

    var body: some View {
        Group {
            if let goal {
                let percent = "\(goal.percentComplete)%", owner = goal.member
                let more = goal.others > 0 ? T.homeGoalsMore(PanelText.whole(goal.others)) : nil
                MfpWidget(.circle, label: PanelText.sentence(T.homeWidgetGoals, goal.mine ? nil : owner.displayName, goal.title, percent, more), module: .saude,
                          done: goal.percentComplete >= 100, progress: Double(goal.percentComplete) / 100, action: { navigate(.goals) }) {
                    if goal.mine {
                        MfpWidgetHead(T.homeWidgetGoals, icon: PanelIcon.goal)
                    } else {
                        MfpWidgetHead(T.homeWidgetGoals, face: { MfpAvatar(owner.displayName, tone: tone(owner), size: .small) }, end: { EmptyView() })
                    }
                    MfpWidgetValue(percent)
                    MfpWidgetMeta(goal.title)
                    if let more { MfpWidgetMeta(more, strong: true) }
                }
            } else {
                MfpWidget(.circle, label: PanelText.sentence(T.homeWidgetGoals, T.homeGoalsEmpty, T.homeGoalsCreate), module: .saude, empty: true, action: { navigate(.goalCreate) }) {
                    MfpWidgetHead(T.homeWidgetGoals, icon: PanelIcon.goal)
                    MfpWidgetMeta(T.homeGoalsEmpty)
                } foot: { MfpWidgetAction(T.homeGoalsCreate) }
            }
        }
        .accessibilityIdentifier(PanelTags.goals)
    }
}
