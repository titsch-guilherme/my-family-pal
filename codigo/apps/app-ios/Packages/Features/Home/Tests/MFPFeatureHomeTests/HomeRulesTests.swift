import Foundation
import Testing
@testable import MFPFeatureHome

/// Rules of the Home on iOS (07-inicio), the same cases as the web-app and Android.
@Suite struct HomeRulesTests {
    private let tuesday = LocalDate(2026, 12, 8)
    private func at(_ h: Int, _ m: Int = 0, _ d: LocalDate? = nil) -> LocalDateTime { LocalDateTime(date: d ?? tuesday, hour: h, minute: m) }

    private var menu: WeekMenu {
        WeekMenu(menuId: "MENU-1", weekStart: LocalDate(2026, 12, 7), draft: true, meals: [
            MenuMeal(date: tuesday, slot: .lunch, recipeId: "R-CURRY", recipeName: "Frango ao curry com arroz"),
            MenuMeal(date: tuesday, slot: .dinner, recipeId: "R-GRAO", recipeName: "Salada de grão-de-bico"),
            MenuMeal(date: tuesday.adding(days: 1), slot: .breakfast, recipeId: "R-AVEIA", recipeName: "Mingau de aveia"),
        ])
    }

    @Test("[RF-INI-RESUMO-001] C01 saudação por período e primeiro nome")
    func greeting() {
        #expect(greetingPeriod(at(5)) == .morning)
        #expect(greetingPeriod(at(11, 59)) == .morning)
        #expect(greetingPeriod(at(12)) == .afternoon)
        #expect(greetingPeriod(at(18)) == .evening)
        #expect(greetingPeriod(at(4, 59)) == .evening)
        #expect(firstName("  Guilherme   Titschkoski ") == "Guilherme")
    }

    @Test("[RF-INI-RESUMO-001] C06 a saudação muda às 5h, 12h e 18h sem sair da tela")
    func nextChange() {
        #expect(minutesToNextGreetingChange(at(11, 30)) == 30)
        #expect(minutesToNextGreetingChange(at(19, 30)) == 4 * 60 + 30 + 5 * 60)
    }

    @Test("[RF-INI-RESUMO-003] C01 a próxima refeição é a da janela atual")
    func currentMeal() {
        let next = nextMeal([menu], now: at(12, 30))
        #expect(next?.meal.recipeName == "Frango ao curry com arroz")
        #expect(next?.draft == true && next?.tomorrow == false)
    }

    @Test("[RF-INI-RESUMO-003] C03 depois da última refeição do dia vem a de amanhã")
    func tomorrowMeal() {
        let next = nextMeal([menu], now: at(22, 30))
        #expect(next?.meal.recipeName == "Mingau de aveia")
        #expect(next?.tomorrow == true)
    }

    @Test("[RF-INI-RESUMO-003] C04 até as 4h vale o lanche da noite de ontem")
    func lateSnack() {
        #expect(currentWindow(at(3, 59)).slot == .lateSnack)
        #expect(currentWindow(at(3, 59)).date == tuesday.adding(days: -1))
        #expect(currentWindow(at(23)).slot == .lateSnack)
        #expect(currentWindow(at(23)).date == tuesday)
    }

    @Test("[RF-INI-RESUMO-003] C08 sem cardápio não há cartão")
    func noMenuNoCard() {
        #expect(nextMeal([nil], now: at(12)) == nil)
    }

    @Test("[RF-INI-RESUMO-004] C01 próximo treino hoje, amanhã ou na data")
    func nextWorkoutDays() {
        let plan = WorkoutPlanView(days: [PlanDay(weekday: 3, workoutId: "W-A", time: "18:00")],
                                   next: .init(weekday: 3, workoutId: "W-A", workoutName: "Treino A"))
        #expect(nextWorkout(plan, now: at(9))?.day == .tomorrow)
        #expect(nextWorkout(plan, now: at(9))?.time == "18:00")
        #expect(nextWorkout(plan, now: at(9, 0, tuesday.adding(days: 1)))?.day == .today)
        #expect(nextWorkout(plan, now: at(9, 0, tuesday.adding(days: 2)))?.day == .onDate(LocalDate(2026, 12, 16)))
        #expect(nextWorkout(nil, now: at(9)) == nil)
    }

    @Test("[RF-INI-RESUMO-002] C01 ordem dos avisos e dispensa por item")
    func notices() {
        let invite = FailedInvite(inviteId: "I-ANA", invitedName: "Ana", targetMemberId: "M-ANA")
        let week = LocalDate(2026, 12, 7)
        let all = noticeStack(failedInvites: [invite], menu: menu, menuLaunched: true, weekStart: week, dismissed: { _ in false })
        #expect(all.map(\.key) == ["failed-invite:I-ANA", "draft-menu:MENU-1"])
        let afterDismiss = noticeStack(failedInvites: [invite], menu: menu, menuLaunched: true, weekStart: week, dismissed: { $0 == "failed-invite:I-ANA" })
        #expect(afterDismiss.map(\.key) == ["draft-menu:MENU-1"])
        #expect(noticeStack(failedInvites: [], menu: nil, menuLaunched: true, weekStart: week, dismissed: { _ in false }).map(\.key) == ["no-menu:2026-12-07"])
    }

    @Test("[RF-INI-RESUMO-006] C01 cardápio escondido no ambiente não gera aviso")
    func hiddenMenuNoNotice() {
        #expect(noticeStack(failedInvites: [], menu: nil, menuLaunched: false, weekStart: LocalDate(2026, 12, 7), dismissed: { _ in false }).isEmpty)
    }

    @Test("[RF-INI-PASSOS-001] C01 família recém-criada vê os quatro passos em ordem")
    func fourSteps() {
        let facts = StepFacts(isAdmin: true, otherMembers: 0, recipes: 0, ownWorkouts: 0, ownConversations: 0, assistantLaunched: true)
        #expect(firstSteps(facts, dismissed: false)?.map(\.step) == [.addMembers, .firstRecipe, .firstWorkout, .talkToAssistant])
    }

    @Test("[RF-INI-PASSOS-001] C03 quem não é administrador não vê adicionar membros")
    func notAdmin() {
        let facts = StepFacts(isAdmin: false, otherMembers: nil, recipes: 0, ownWorkouts: 0, ownConversations: 0, assistantLaunched: true)
        #expect(firstSteps(facts, dismissed: false)?.map(\.step) == [.firstRecipe, .firstWorkout, .talkToAssistant])
    }

    @Test("[RF-INI-PASSOS-001] C04 sem assistente lançado o passo não aparece")
    func noAssistant() {
        let facts = StepFacts(isAdmin: true, otherMembers: 0, recipes: 0, ownWorkouts: 0, ownConversations: nil, assistantLaunched: false)
        #expect(firstSteps(facts, dismissed: false)?.contains { $0.step == .talkToAssistant } == false)
    }

    @Test("[RF-INI-PASSOS-001] C05 tudo feito ou dispensado esconde a área")
    func allDoneHides() {
        let done = StepFacts(isAdmin: true, otherMembers: 2, recipes: 3, ownWorkouts: 1, ownConversations: 1, assistantLaunched: true)
        #expect(firstSteps(done, dismissed: false) == nil)
        let fresh = StepFacts(isAdmin: true, otherMembers: 0, recipes: 0, ownWorkouts: 0, ownConversations: 0, assistantLaunched: true)
        #expect(firstSteps(fresh, dismissed: true) == nil)
    }

    @Test("[RF-INI-PASSOS-002] C01 o passo feito fica marcado como feito")
    func stepDone() {
        let facts = StepFacts(isAdmin: true, otherMembers: 0, recipes: 4, ownWorkouts: 0, ownConversations: 0, assistantLaunched: true)
        #expect(firstSteps(facts, dismissed: false)?.first { $0.step == .firstRecipe }?.done == true)
    }

    @Test("[RF-INI-RESUMO-009] o dia da semana do serviço de saúde vira o dia ISO")
    func weekdays() {
        #expect(HTTPHomeGateway.weekday("mon") == 1)
        #expect(HTTPHomeGateway.weekday("wed") == 3)
        #expect(HTTPHomeGateway.weekday("sun") == 7)
        #expect(LocalDate(2026, 12, 8).weekday == 2)
        #expect(weekStartOf(LocalDate(2026, 12, 13)) == LocalDate(2026, 12, 7))
    }
}
