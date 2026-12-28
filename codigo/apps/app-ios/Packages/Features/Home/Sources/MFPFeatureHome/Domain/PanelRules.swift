import Foundation

// The widgets of the Home panel (RN-INI-PAINEL-003 to -010, -012 to -014), the same rules as the web-app's
// (`modules/home/src/domain/panel.ts`) and Android's (PanelRules.kt), over the two summaries, the week's menu and the
// members. Texts, colours and routes belong to the screen. Where a rule takes `health: HomeHealthSummary?`, nil means
// Health is hidden here.

private extension MealSlot {
    /// Place in the day.
    var order: Int { Self.allCases.firstIndex(of: self)! }
}

/// Members on the panel (RN-INI-PAINEL-010): the active ones, whoever is using the app first, then the Family order.
public func panelMembers(_ members: [PanelMember], me: String) -> [PanelMember] {
    let active = members.filter { $0.status == .active }
    return active.filter { $0.memberId == me } + active.filter { $0.memberId != me }
}

/// Meals that make a day without a menu complete, and the ones its ring counts to (RN-INI-PAINEL-008 and -003).
private let mealsWithoutMenu = 3
private let ringMealsWithoutMenu = 4

/// What the day of a member asks (RN-INI-PAINEL-008).
public struct DayProgress: Equatable, Sendable {
    public let done: Int, total: Int
    /// Meals of the menu still to log, in the order of the day.
    public let missingMeals: [MealSlot]
    /// Without a menu: how many more meals the day needs.
    public let missingAnyMeals: Int
    public let missingWorkout: Bool, complete: Bool
}

/// `health` nil: Health is hidden, only the diary counts. A module that failed never gets here (INI-P-24).
func dayProgress(_ date: LocalDate, nutrition: MemberNutrition?, health: MemberHealth?) -> DayProgress {
    let meals = nutrition?.on(date)
    let training = health?.on(date)
    let planned = meals?.plannedMeals ?? []
    let logged = meals?.loggedMeals ?? []
    let missing = planned.filter { !logged.contains($0) }.sorted { $0.order < $1.order }
    let mealsTotal = planned.isEmpty ? mealsWithoutMenu : planned.count
    let mealsDone = planned.isEmpty ? min(logged.count, mealsWithoutMenu) : planned.count - missing.count
    let workoutAsked = training?.workoutRequired == true
    let missingWorkout = workoutAsked && training?.workoutComplete != true
    return DayProgress(
        done: mealsDone + (workoutAsked && !missingWorkout ? 1 : 0),
        total: mealsTotal + (workoutAsked ? 1 : 0),
        missingMeals: missing,
        missingAnyMeals: planned.isEmpty ? mealsTotal - mealsDone : 0,
        missingWorkout: missingWorkout,
        complete: meals?.mealsComplete == true && !missingWorkout
    )
}

public struct DiaryRing: Equatable, Sendable {
    public let member: PanelMember, consumedKcal: Double, targetKcal: Double?, loggedMeals: Int
    /// Meals the ring counts to without a target: the ones of the day's menu, or 4.
    public let mealsOfDay: Int
    /// 0 to 1: calories over the target or, without a target, meals over the ones of the day.
    public let progress: Double
    /// The day is complete: the ring gets the tick (RF-INI-PAINEL-007 C01).
    public let dayComplete: Bool
}

/// Family diary (RN-INI-PAINEL-003). With Health unknown no ring gets the tick.
public func diaryRings(_ members: [PanelMember], nutrition: HomeNutritionSummary, health: HealthRead) -> [DiaryRing] {
    members.map { member in
        let mine = nutrition.of(member.memberId)
        let day = mine?.on(nutrition.date)
        let consumed = mine?.today.consumedKcal ?? 0
        let target = mine?.today.targetKcal.flatMap { $0 > 0 ? $0 : nil }
        let logged = day?.loggedMeals.count ?? 0
        let planned = day?.plannedMeals.count ?? 0
        let mealsOfDay = planned > 0 ? planned : ringMealsWithoutMenu
        // From the whole numbers the screen shows: "1.800 de 1.800" is the target reached, not 99.9% of it (DIV-378).
        let share = target.map { consumed.rounded() / max(1, $0.rounded()) } ?? Double(logged) / Double(mealsOfDay)
        return DiaryRing(
            member: member, consumedKcal: consumed, targetKcal: target, loggedMeals: logged, mealsOfDay: mealsOfDay,
            progress: min(1, share),
            dayComplete: health != .unknown && dayProgress(nutrition.date, nutrition: mine, health: health.summary?.of(member.memberId)).complete
        )
    }
}

/// Nobody logged a meal yet: the diary has nothing to show (RN-INI-PAINEL-011, empty state).
public func diaryIsEmpty(_ nutrition: HomeNutritionSummary) -> Bool {
    !nutrition.setup.loggedAnyMeal && nutrition.members.allSatisfy { $0.days.allSatisfy(\.loggedMeals.isEmpty) }
}

/// Every adult completed the day (RN-INI-PAINEL-010).
public func diaryDone(_ rings: [DiaryRing]) -> Bool {
    let adults = rings.filter { $0.member.kind == .adult }
    return !adults.isEmpty && adults.allSatisfy(\.dayComplete)
}

public enum MealState: Sendable { case past, next, later }

/// `next` may be tomorrow's, after the last meal of today.
public struct TodayMenu: Equatable, Sendable {
    public struct Meal: Equatable, Sendable { public let slot: MealSlot, recipeName: String, state: MealState }
    public let draft: Bool, meals: [Meal], next: NextMeal?
}

/// Today's menu (RN-INI-PAINEL-004). `nil`: the current week has no menu.
public func todayMenu(_ menus: [WeekMenu?], now: LocalDateTime) -> TodayMenu? {
    let today = now.date
    guard let week = menus.compactMap({ $0 }).first(where: { $0.weekStart == weekStartOf(today) }) else { return nil }
    let next = nextMeal(menus, now: now)
    let window = currentWindow(now)
    // Until 4:00 the window is still the previous evening's: nothing of today has passed.
    let from = window.date == today ? window.slot : .breakfast
    let meals = MealSlot.allCases.compactMap { slot in week.meals.first { $0.date == today && $0.slot == slot } }.map { meal in
        let isNext = next?.meal.date == today && next?.meal.slot == meal.slot
        return TodayMenu.Meal(slot: meal.slot, recipeName: meal.recipeName, state: isNext ? .next : meal.slot.order < from.order ? .past : .later)
    }
    return TodayMenu(draft: week.draft, meals: meals, next: next)
}

/// `total` are the workouts of the day: rest does not count. `inProgress` is one's own session, and `here` says
/// it is on this device, the only one with "Voltar ao treino".
public struct TodayWorkouts: Equatable, Sendable {
    public struct Row: Equatable, Sendable { public let member: PanelMember, state: WorkoutState, workoutName: String?, time: String? }
    public struct OpenSession: Equatable, Sendable { public let workoutId: String?, sessionId: String?, here: Bool }
    public let rows: [Row], done: Int, total: Int, inProgress: OpenSession?
}

/// Today's workout (RN-INI-PAINEL-005). `nil`: nobody has a plan.
public func todayWorkouts(_ members: [PanelMember], health: HomeHealthSummary, me: String) -> TodayWorkouts? {
    let rows = members.compactMap { member -> TodayWorkouts.Row? in
        guard let today = health.of(member.memberId)?.today, today.state != .noPlan else { return nil }
        return TodayWorkouts.Row(member: member, state: today.state, workoutName: today.workoutName, time: today.time)
    }
    guard !rows.isEmpty else { return nil }
    let mine = health.of(me)?.today
    return TodayWorkouts(
        rows: rows,
        done: rows.count { $0.state == .done },
        total: rows.count { $0.state != .rest },
        inProgress: mine.flatMap { $0.state == .inProgress ? TodayWorkouts.OpenSession(workoutId: $0.workoutId, sessionId: $0.sessionId, here: $0.onThisDevice) : nil }
    )
}

/// The seven dates of the current week, Monday first.
func weekDates(_ today: LocalDate) -> [LocalDate] { (0..<7).map { weekStartOf(today).adding(days: $0) } }

public struct TrainingWeek: Equatable, Sendable {
    public struct Day: Equatable, Sendable { public let date: LocalDate, members: [PanelMember] }
    public let total: Int, days: [Day]
}

/// Week of workouts (RN-INI-PAINEL-006): sessions of the week and who trained on each day.
public func trainingWeek(_ members: [PanelMember], health: HomeHealthSummary, today: LocalDate) -> TrainingWeek {
    func sessions(_ member: PanelMember, _ date: LocalDate) -> Int { health.of(member.memberId)?.on(date)?.sessions ?? 0 }
    let dates = weekDates(today)
    return TrainingWeek(
        total: dates.reduce(0) { sum, date in members.reduce(sum) { $0 + sessions($1, date) } },
        days: dates.map { date in TrainingWeek.Day(date: date, members: members.filter { sessions($0, date) > 0 }) }
    )
}

/// `others`: active goals of the other members ("+N da família").
public struct GoalWidget: Equatable, Sendable {
    public let member: PanelMember, mine: Bool, title: String, percentComplete: Int, others: Int
}

/// Goals (RN-INI-PAINEL-007): mine with the most progress or, without one, the first of another member. `nil`: none.
public func goalWidget(_ members: [PanelMember], health: HomeHealthSummary, me: String) -> GoalWidget? {
    func goal(_ member: PanelMember) -> TopGoal? { health.of(member.memberId)?.topGoal }
    guard let shown = members.first(where: { $0.memberId == me && goal($0) != nil }) ?? members.first(where: { goal($0) != nil }),
          let top = goal(shown) else { return nil }
    let others = members.filter { $0.memberId != shown.memberId }.reduce(0) { $0 + (health.of($1.memberId)?.activeGoals ?? 0) }
    return GoalWidget(member: shown, mine: shown.memberId == me, title: top.title, percentComplete: top.percentComplete, others: others)
}

/// `openEnded`: every day of the period is complete, so the run may start before what was read.
public struct CompleteRun: Equatable, Sendable { public let days: Int, openEnded: Bool }

/// Complete days in a row that end on `last`, as far back as the period goes.
private func completeRun(_ me: String, _ nutrition: HomeNutritionSummary, _ health: HomeHealthSummary?, last: LocalDate) -> CompleteRun {
    let food = nutrition.of(me)
    let training = health?.of(me)
    let dates = (food?.days ?? []).map(\.date).filter { $0 <= last }.sorted(by: >)
    let run = dates.prefix { dayProgress($0, nutrition: food, health: training).complete }.count
    return CompleteRun(days: run, openEnded: !dates.isEmpty && run == dates.count)
}

/// An earlier period: what it adds to a streak that reached its first day.
public func earlierRun(me: String, nutrition: HomeNutritionSummary, health: HomeHealthSummary?) -> CompleteRun {
    completeRun(me, nutrition, health, last: nutrition.date)
}

public struct Streak: Equatable, Sendable { public var days: Int; public let todayComplete: Bool, openEnded: Bool }

/// Streak of whoever is using the app (RN-INI-PAINEL-009): complete days in a row up to yesterday, plus today when complete.
public func streakOf(me: String, nutrition: HomeNutritionSummary, health: HomeHealthSummary?) -> Streak {
    let before = completeRun(me, nutrition, health, last: nutrition.date.adding(days: -1))
    let todayComplete = dayProgress(nutrition.date, nutrition: nutrition.of(me), health: health?.of(me)).complete
    return Streak(days: before.days + (todayComplete ? 1 : 0), todayComplete: todayComplete, openEnded: before.openEnded)
}

/// The largest of the record kept and the streak now (INI-P-21).
public func bestStreak(kept: Int?, days: Int) -> Int { max(kept ?? 0, days) }

/// Days of the current week every adult completed (RN-INI-PAINEL-009, "Semana da família").
public func familyWeek(_ members: [PanelMember], nutrition: HomeNutritionSummary, health: HomeHealthSummary?) -> Int {
    let adults = members.filter { $0.kind == .adult }
    guard !adults.isEmpty else { return 0 }
    return weekDates(nutrition.date).count { date in
        date <= nutrition.date && adults.allSatisfy { dayProgress(date, nutrition: nutrition.of($0.memberId), health: health?.of($0.memberId)).complete }
    }
}

/// `tomorrowLunch` and `tomorrowDinner`: main meals of the next day, from next week's menu on a Sunday.
public struct MenuWeek: Equatable, Sendable {
    public struct Meal: Equatable, Sendable { public let slot: MealSlot, logged: Bool }
    public struct Day: Equatable, Sendable { public let date: LocalDate, today: Bool, meals: [Meal] }
    public let weekStart: LocalDate, draft: Bool, logged: Int, total: Int, days: [Day], tomorrowLunch: String?, tomorrowDinner: String?
}

/// Week's menu (RN-INI-PAINEL-014), with what whoever is using the app already logged. `nil`: the week has no menu.
public func menuWeek(_ menus: [WeekMenu?], nutrition: HomeNutritionSummary, me: String, today: LocalDate) -> MenuWeek? {
    let known = menus.compactMap { $0 }
    guard let week = known.first(where: { $0.weekStart == weekStartOf(today) }) else { return nil }
    let food = nutrition.of(me)
    let days = weekDates(today).map { date in
        let logged = food?.on(date)?.loggedMeals ?? []
        let planned = MealSlot.allCases.filter { slot in week.meals.contains { $0.date == date && $0.slot == slot } }
        return MenuWeek.Day(date: date, today: date == today, meals: planned.map { MenuWeek.Meal(slot: $0, logged: logged.contains($0)) })
    }
    let meals = days.flatMap(\.meals)
    func tomorrow(_ slot: MealSlot) -> String? { known.flatMap(\.meals).first { $0.date == today.adding(days: 1) && $0.slot == slot }?.recipeName }
    return MenuWeek(weekStart: week.weekStart, draft: week.draft, logged: meals.count(where: \.logged), total: meals.count, days: days,
                    tomorrowLunch: tomorrow(.lunch), tomorrowDinner: tomorrow(.dinner))
}

public enum PanelSlot: CaseIterable, Sendable { case diary, menuToday, workoutToday, celebration, fullDay, streak, menuWeek, workoutWeek, goals }

/// Reading order of the widgets, the same at every size (RN-INI-PAINEL-002), without the ones of a module hidden here.
public func panelOrder(diary: Bool, menu: Bool, workouts: Bool, goals: Bool) -> [PanelSlot] {
    PanelSlot.allCases.filter {
        switch $0 {
        case .diary, .celebration, .fullDay, .streak: diary
        case .menuToday: menu
        // The week's menu counts the meals logged in the diary.
        case .menuWeek: menu && diary
        case .workoutToday, .workoutWeek: workouts
        case .goals: goals
        }
    }
}

/// Today of whoever is using the app: `nil` while (or if) one of the two modules has no answer, never a partial number (INI-P-24).
public func todayOf(me: String, nutrition: HomeNutritionSummary?, health: HealthRead) -> DayProgress? {
    guard let nutrition, health != .unknown else { return nil }
    return dayProgress(nutrition.date, nutrition: nutrition.of(me), health: health.summary?.of(me))
}

/// Once a day (RN-INI-PAINEL-008): the day is complete and it was not celebrated yet on this device.
public func celebratesNow(_ day: DayProgress?, today: LocalDate, lastCelebrated: LocalDate?) -> Bool {
    day?.complete == true && lastCelebrated != today
}

/// `differenceKcal`: how much is left, or how much it went over.
public struct EnergyToday: Equatable, Sendable { public let consumedKcal: Double, targetKcal: Double, over: Bool, differenceKcal: Double }

/// Day summary of whoever is using the app (RN-INI-PAINEL-013); `nil` without a calorie target.
public func energyToday(me: String, nutrition: HomeNutritionSummary) -> EnergyToday? {
    guard let today = nutrition.of(me)?.today, let target = today.targetKcal, target > 0 else { return nil }
    return EnergyToday(consumedKcal: today.consumedKcal, targetKcal: target, over: today.consumedKcal > target, differenceKcal: abs(target - today.consumedKcal))
}
