import Foundation
import MFPDesignSystem
import Testing
import ViewInspector
@testable import MFPFeatureFoods
@testable import MFPFeatureFoodsFakes

@MainActor @Suite struct RfAliDiario001Tests {
    @Test("[RF-ALI-DIARIO-001] C01 Dia com registros e meta completa") func rfAliDiario001C01() async throws {
        let m = await FoodsWorld().diary()
        let n = summary(m.d)
        #expect(n.target == 2200)
        #expect(DiaryFmt.kcal(n.remaining!) == "953")
        let bread = try #require(m.d.entries.first { $0.name == "Pão italiano" })
        #expect(DiaryFmt.entryMeta(bread).hasPrefix("2 fatias · 100 g"))
        #expect(m.d.meals.first { $0.meal == .breakfast }?.status == .within)
        #expect(Meal.allCases.map(DiaryFmt.mealName) == ["Café da manhã", "Almoço", "Lanche da tarde", "Jantar", "Lanche da noite"])
        #expect(m.day!.canLog)
    }

    @Test("[RF-ALI-DIARIO-001] C02 Acima da meta") func rfAliDiario001C02() async throws {
        let m = await FoodsWorld(edit: { $0.aboveTarget() }).diary(member: "marina")
        let n = summary(m.d)
        #expect(n.over)
    }

    @Test("[RF-ALI-DIARIO-001] C03 Membro sem meta") func rfAliDiario001C03() async throws {
        let m = await FoodsWorld().diary(member: "lia")
        let n = summary(m.d)
        #expect(n.target == nil)
        #expect(DiaryFmt.kcal(n.consumed) == "610")
        #expect(T.diarySetTargetHint == "Defina uma meta para ver quanto falta.")
    }

    @Test("[RF-ALI-DIARIO-001] C04 Dia vazio") func rfAliDiario001C04() async throws {
        let m = await FoodsWorld().diary(date: DiaryDay(2026, 12, 1))
        #expect(m.d.entries.isEmpty)
        #expect(DiaryFmt.kcal(summary(m.d).remaining!) == "2.200")
        #expect(m.day!.canLog)
    }

    private static func at(_ iso: String) throws -> Date { try #require(ISO8601DateFormatter().date(from: iso)) }
    private let saturday = DiaryDay(2026, 12, 12), sunday = DiaryDay(2026, 12, 13)
    /// Saturday at 23:58, with the diary of `date`, or of today, on screen.
    private func lateOnSaturday(date: DiaryDay? = nil) async throws -> (FoodsWorld, DiaryModel) {
        let w = FoodsWorld(now: try Self.at("2026-12-12T23:58:00-03:00"))
        return (w, await w.diary(date: date))
    }
    private func midnight(_ w: FoodsWorld) throws { w.clock.go(to: try Self.at("2026-12-13T00:00:01-03:00")) }

    @Test("[RF-ALI-DIARIO-001] C05 Virada do dia - o diário de hoje passa para o domingo") func rfAliDiario001C05() async throws {
        let (w, m) = try await lateOnSaturday()
        await m.checkToday()
        #expect(m.day?.date == saturday)
        try midnight(w)
        await m.checkToday()
        #expect(m.day?.date == sunday && m.day?.today == sunday)
        #expect(m.day?.diary.value != nil)
        #expect(DiaryFmt.dayTitle(m.day!.date, today: m.day!.today).0 == "Hoje")
    }

    @Test("[RF-ALI-DIARIO-001] C05 quem tinha escolhido outro dia continua nele") func rfAliDiario001C05Chosen() async throws {
        let (w, m) = try await lateOnSaturday()
        await m.go(date: DiaryDay(2026, 12, 1))
        try midnight(w)
        await m.checkToday()
        #expect(m.day?.date == DiaryDay(2026, 12, 1) && m.day?.today == sunday)
        #expect(w.changes.chosenDate(today: sunday) == DiaryDay(2026, 12, 1))
    }

    @Test("[RF-ALI-DIARIO-001] C05 o que se registra a partir do diário de sábado entra no sábado") func rfAliDiario001C05Log() async throws {
        let (w, m) = try await lateOnSaturday()
        let before = await w.state().entries.count
        try midnight(w)
        // "Adicionar" and its meal were picked with the diary still on Saturday.
        let add = await w.add(meal: .dinner)
        #expect(add.state.value?.date == saturday)
        await add.logQuick(Macros(250, 0, 0, 0), name: "Lanche", defaultName: T.addFoodQuickCalories)
        let entries = await w.state().entries
        #expect(entries.count == before + 1 && entries.last?.date == saturday)
        await m.checkToday()
        #expect(m.day?.date == sunday)
    }

    @Test("[RF-ALI-DIARIO-001] C05 \"Registrar no diário\" começado depois da meia-noite entra no domingo") func rfAliDiario001C05Recipe() async throws {
        let (w, _) = try await lateOnSaturday()
        try midnight(w)
        #expect(await w.add().state.value?.date == sunday)
    }

    @Test("[RF-ALI-DIARIO-001] C05 a página de uma refeição continua no dia dela, e na volta o diário passa") func rfAliDiario001C05Page() async throws {
        let (w, m) = try await lateOnSaturday()
        try midnight(w)
        await m.checkToday(follow: false)
        #expect(m.day?.date == saturday && m.day?.today == sunday)
        #expect(DiaryFmt.dayTitle(m.day!.date, today: m.day!.today).0 == "Ontem")
        // Added from the page, it goes to its day.
        #expect(await w.add(meal: .dinner).state.value?.date == saturday)
        await m.checkToday()
        #expect(m.day?.date == sunday)
    }

    @Test("[RF-ALI-DIARIO-001] C05 \"Ver diário\" do que foi registrado depois da meia-noite abre o sábado, e fica nele") func rfAliDiario001C05See() async throws {
        let (w, m) = try await lateOnSaturday()
        let add = await w.add(meal: .dinner)
        try midnight(w)
        await add.logQuick(Macros(250, 0, 0, 0), name: "Lanche", defaultName: T.addFoodQuickCalories)
        let snackbar = MfpSnackbarCenter()
        let screen = AddFoodView(model: add, snackbar: snackbar, navigator: nil, onBack: {}, onNavigate: { _ in })
        try screen.inspect().find(where: { (try? $0.callOnChange(oldValue: 0, newValue: add.logs)) != nil })
        let asks = w.changes.dayAsks
        snackbar.performAction()
        #expect(w.changes.dayAsks == asks + 1)
        let read = m.followAsked()
        // The check runs as soon as the diary is back.
        await m.checkToday()
        await read?.value
        await m.load()
        #expect(m.day?.date == saturday && m.day?.today == sunday)
        #expect(m.d.entries.contains { $0.name == "Lanche" })
        // A diary opened now, as when another section was on screen, opens on it too.
        let other = DiaryModel(useCases: w.useCases, changes: w.changes)
        await other.load()
        await other.checkToday()
        #expect(other.day?.date == saturday)
    }

    @Test("[RF-ALI-DIARIO-001] C05 \"Ver diário\" com o Diário guardado em outro dia, desde antes da meia-noite") func rfAliDiario001C05SeeFromFriday() async throws {
        let (w, m) = try await lateOnSaturday(date: DiaryDay(2026, 12, 11))
        try midnight(w)
        w.changes.view(memberId: try #require(m.day?.memberId), date: saturday)
        await m.followAsked()?.value
        await m.checkToday()
        #expect(m.day?.date == saturday && m.day?.diary.value != nil)
    }

    @Test("[RF-ALI-DIARIO-001] C05 o sábado escolhido no calendário aberto antes da meia-noite continua nele") func rfAliDiario001C05Calendar() async throws {
        let (w, m) = try await lateOnSaturday()
        try midnight(w)
        await m.go(date: saturday)
        await m.checkToday()
        #expect(m.day?.date == saturday && m.day?.today == sunday)
        // Another member, with no day picked, keeps what was chosen.
        await m.go(memberId: "marina")
        #expect(m.day?.date == saturday)
    }

    @Test("[RF-ALI-DIARIO-001] C05 \"Tentar de novo\" depois da meia-noite não prende o Diário em ontem") func rfAliDiario001C05Retry() async throws {
        let (w, m) = try await lateOnSaturday()
        try midnight(w)
        await m.checkToday(follow: false)
        await m.retry()
        #expect(m.day?.date == saturday && m.day?.diary.value != nil)
        await m.checkToday()
        #expect(m.day?.date == sunday)
    }

    @Test("[RF-ALI-DIARIO-008] C02 [RF-ALI-DIARIO-001] C05 \"Alterar registro\" salvo depois da meia-noite continua no sábado") func rfAliDiario001C05Edit() async throws {
        let (w, m) = try await lateOnSaturday()
        let entry = try #require(m.d.entries.first { $0.name == "Banana" })
        try midnight(w)
        #expect(await m.saveEdit(entry, meal: .dinner, measureId: nil, quantity: 2))
        let saved = try #require(await w.state().entries.first { $0.entry.entryId == entry.entryId })
        #expect(saved.date == saturday && saved.entry.meal == .dinner && saved.entry.quantity == 2)
        await m.checkToday()
        #expect(m.day?.date == sunday)
    }

    @Test("[RF-ALI-DIARIO-001] C05 com uma folha aberta ou algo sendo gravado, o Diário espera") func rfAliDiario001C05Held() async throws {
        let (_, m) = try await lateOnSaturday()
        let entry = try #require(m.d.entries.first)
        func holds(_ sheet: DiaryDayView.Sheet?) -> Bool {
            DiaryDayView(model: m, sectionNav: nil, snackbar: MfpSnackbarCenter(), navigator: nil, onNavigate: { _ in }, sheet: sheet).holdsDay
        }
        #expect(!holds(nil))
        let sheets: [DiaryDayView.Sheet] = [.date, .add, .more, .item(entry), .copy(.lunch), .planned(PlannedLog(diary: m, meal: .lunch, plans: []))]
        #expect(sheets.allSatisfy { holds($0) })
    }
}
