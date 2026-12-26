import MFPDesignSystem
import SwiftUI
import Testing
import ViewInspector
@testable import MFPFeatureFoods
@testable import MFPFeatureFoodsFakes

/// The app knows the names of the active members only: who recorded something and left the family comes as an id, which
/// is not shown (DIV-2121).
@MainActor @Suite struct WhoLeftTheFamilyTests {
    private static let gone = "01JH8Q5D3VQ4X7M2N9R6T1WZKC"

    /// The example family, with everything in it recorded by someone who left.
    private func world() -> FoodsWorld {
        let gone = Self.gone
        return FoodsWorld(edit: { s in
            for i in s.family.indices { s.family[i].createdBy = gone }
            for i in s.entries.indices { s.entries[i].entry.recordedBy = gone }
            for (member, t) in s.targets {
                s.targets[member] = FakeTargets(targets: t.targets, history: t.history.map { TargetsHistoryItem(targets: $0.targets, changedBy: gone, changedAt: $0.changedAt) })
            }
        })
    }

    private func texts(_ view: some View) throws -> String {
        try view.inspect().findAll(ViewType.Text.self).compactMap { try? $0.string() }.joined(separator: "\n")
    }

    @Test("[RF-ALI-ALIMENTO-003] C01 Detalhes - quem cadastrou e saiu da família não aparece pelo id (DIV-2121)")
    func foodDetail() async throws {
        let w = world()
        let food = try #require(await w.state().family.first)
        let shown = try texts(FoodDetailView(model: await w.detail(food.foodId), snackbar: MfpSnackbarCenter(), onBack: {}, onNavigate: { _ in }))
        #expect(shown.contains(food.name))
        #expect(!shown.contains(Self.gone) && !shown.contains("cadastrado por"))
    }

    @Test("[RF-ALI-DIARIO-011] C01 No diário da Lia, o que outro adulto registrou diz quem foi; o próprio, não (DIV-1996)")
    func dependentDiary() async throws {
        let m = await FoodsWorld().diary(member: "lia"), day = try #require(m.day)
        let lines = m.d.entries.map { DiaryFmt.dayMeta(day, $0) }
        #expect(lines.contains { $0.hasSuffix(" · Marina registrou") })
        #expect(!lines.contains { $0.contains("Guilherme registrou") })
        let own = await FoodsWorld(persona: .dependent).diary(), hers = try #require(own.day)
        #expect(own.d.entries.contains { DiaryFmt.dayMeta(hers, $0).hasSuffix("Guilherme registrou") })
        #expect(try texts(DiaryDayView(model: m, sectionNav: nil, snackbar: MfpSnackbarCenter(), navigator: nil, onNavigate: { _ in })).contains("Marina registrou"))
    }

    @Test("[RF-ALI-DIARIO-011] C01 No diário da Lia, quem saiu da família não aparece pelo id (DIV-2121)")
    func dependentDiaryOfWhoLeft() async throws {
        let m = await world().diary(member: "lia"), day = try #require(m.day)
        #expect(!m.d.entries.isEmpty)
        #expect(!m.d.entries.contains { DiaryFmt.dayMeta(day, $0).contains(Self.gone) || DiaryFmt.dayMeta(day, $0).contains("registrou") })
    }

    @Test("[RF-ALI-DIARIO-008] C01 Alterar registro - de quem saiu da família ficam a refeição e a hora (DIV-2121)")
    func editEntry() async throws {
        let m = await world().diary()
        let day = try #require(m.day), entry = try #require(m.d.entries.first { $0.name == "Pão italiano" })
        #expect(DiaryFmt.entryLine(entry, who: DiaryFmt.who(day, entry)).wholeMatch(of: /Café da manhã · \d{1,2}:\d{2}/) != nil)
        #expect(DiaryFmt.entryLine(entry, who: "Marina").contains("registrado por Marina às"))
    }

    @Test("[RF-ALI-MACRO-008] C01 Meta e histórico - de quem saiu da família fica a data (DIV-2121)")
    func targets() async throws {
        let m = await world().targets()
        let s = try #require(m.current), last = try #require(s.data.history.first)
        let line = targetsLastChangeText(Fmt.shortDate(last.changedAt), who: s.who(last.changedBy, you: T.diaryYouLower))
        #expect(line == "Última alteração: \(Fmt.shortDate(last.changedAt))")
        #expect(targetsLastChangeText("8 dez", who: "Marina") == "Última alteração: 8 dez · Marina")
        #expect(try !texts(TargetsHistoryView(model: m, onBack: {})).contains(Self.gone))
    }
}
