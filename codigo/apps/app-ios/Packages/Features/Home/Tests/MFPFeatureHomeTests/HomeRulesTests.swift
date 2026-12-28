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

    @Test("[RF-INI-RESUMO-001] C01 a C05 saudação por período, pela hora do aparelho, e primeiro nome")
    func greeting() {
        #expect(greetingPeriod(at(5)) == .morning)
        #expect(greetingPeriod(at(11, 59)) == .morning)
        #expect(greetingPeriod(at(12)) == .afternoon)
        #expect(greetingPeriod(at(17, 59)) == .afternoon)
        #expect(greetingPeriod(at(18)) == .evening)
        #expect(greetingPeriod(at(3)) == .evening)
        #expect(greetingPeriod(at(4, 59)) == .evening)
        // 11:00 in São Paulo is already the afternoon in Lisbon (C05): the device's time zone decides.
        let moment = Date(timeIntervalSince1970: 1_796_738_400)  // 2026-12-08T14:00:00Z
        func local(_ zone: String) -> LocalDateTime {
            var calendar = Calendar(identifier: .gregorian)
            calendar.timeZone = TimeZone(identifier: zone)!
            return LocalDateTime(moment, calendar: calendar)
        }
        #expect(greetingPeriod(local("America/Sao_Paulo")) == .morning)
        #expect(greetingPeriod(local("Europe/Lisbon")) == .afternoon)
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

    /// The slot of the next meal at `now`, with only these meals on the menu.
    private func slot(_ now: LocalDateTime, _ meals: (Int, MealSlot)...) -> MealSlot? {
        let all = meals.map { MenuMeal(date: tuesday.adding(days: $0.0), slot: $0.1, recipeId: "R", recipeName: "Receita") }
        return nextMeal([WeekMenu(menuId: "MENU-2", weekStart: LocalDate(2026, 12, 7), draft: false, meals: all)], now: now)?.meal.slot
    }

    @Test("[RF-INI-RESUMO-003] C02 a janela troca às 14h01")
    func windowChanges() {
        #expect(slot(at(14), (0, .lunch), (0, .afternoonSnack), (0, .dinner)) == .lunch)
        #expect(slot(at(14, 1), (0, .lunch), (0, .afternoonSnack), (0, .dinner)) == .afternoonSnack)
    }

    @Test("[RF-INI-RESUMO-003] C04 sem a refeição da janela vale a seguinte")
    func missingSlot() { #expect(slot(at(15), (0, .lunch), (0, .dinner)) == .dinner) }

    @Test("[RF-INI-RESUMO-003] C05 às 23h sem lanche da noite vem o café de amanhã")
    func noLateSnack() { #expect(slot(at(23), (0, .dinner), (1, .breakfast)) == .breakfast) }

    @Test("[RF-INI-RESUMO-003] C06 o lanche da noite vale até as 4h")
    func lateSnackMeal() {
        let tomorrow = tuesday.adding(days: 1)
        #expect(slot(at(23), (0, .lateSnack), (1, .breakfast)) == .lateSnack)
        #expect(slot(at(1, 0, tomorrow), (0, .lateSnack), (1, .breakfast)) == .lateSnack)
        #expect(slot(at(4, 1, tomorrow), (0, .lateSnack), (1, .breakfast)) == .breakfast)
    }

    @Test("[RF-INI-RESUMO-003] C06 até as 4h vale o lanche da noite de ontem")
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

    @Test("a semana começa na segunda-feira")
    func weekdays() {
        #expect(LocalDate(2026, 12, 8).weekday == 2)
        #expect(weekStartOf(LocalDate(2026, 12, 13)) == LocalDate(2026, 12, 7))
    }
}
