import Foundation
import Testing
@testable import MFPFeatureWorkouts

@Suite struct RfSauExercicio001Tests {
    @Test("[RF-SAU-EXERCICIO-001] C01 Buscar por nome")
    func searchByName() async throws {
        let w = await World()
        let found = try await w.uc.search("remada", filter: .init(), language: .ptBR, memberId: World.g)
        #expect(!found.isEmpty)
        #expect(found.allSatisfy { e in ([e.name(.ptBR)] + e.synonyms(.ptBR)).contains { ExerciseRules.fold($0).contains("remada") } })
        // Sem acento e sem diferenciar maiúsculas; os já usados pelo membro ficam acima (ADR-0076), com empate pelo nome:
        // Remada baixa, Remada curvada, Remada unilateral.
        let folded = try await w.uc.search("REMÁDA", filter: .init(), language: .ptBR, memberId: World.g)
        #expect(folded.map(\.id) == found.map(\.id))
        #expect(Array(found.prefix(3)).map(\.id) == ["seated-cable-row", "barbell-bent-over-row", "one-arm-dumbbell-row"])
        #expect(found.contains { $0.id == "fam-inverted-row" && $0.isFamily })
    }

    @Test("[RF-SAU-EXERCICIO-001] C06 Buscar com erro de digitação")
    func searchWithTypo() async throws {
        let w = await World()
        let found = try await w.uc.search("agachameto", filter: .init(), language: .ptBR, memberId: World.g)
        #expect(found.prefix(3).contains { $0.id == "back-squat" }, "\(found.prefix(3).map(\.id))")
    }

    @Test("[RF-SAU-EXERCICIO-001] C02 Filtrar por grupo muscular e equipamento")
    func filterByMuscleAndEquipment() async throws {
        let w = await World()
        let filter = ExerciseRules.Filter(regions: [.back], equipment: [.dumbbellPair])
        let found = try await w.uc.search("", filter: filter, language: .ptBR, memberId: World.g)
        #expect(!found.isEmpty)
        #expect(found.allSatisfy { e in !Set(e.primary + e.secondary).isDisjoint(with: MuscleRegion.back.groups) && e.equipment.filterFamily == .dumbbellPair })
        #expect(found.contains { $0.id == "one-arm-dumbbell-row" })
        #expect(!found.contains { $0.id == "barbell-bent-over-row" })
        // Costas filtra só `back` (DIV-056): o Stiff com halteres, que tem lombar como auxiliar, não entra.
        #expect(!found.contains { $0.id == "romanian-deadlift" })
        // O filtro conta grupo primário ou secundário: o pullover (secundário peito) entra em "Peito".
        let chest = try await w.uc.search("", filter: .init(regions: [.chest]), language: .ptBR, memberId: World.g)
        #expect(chest.contains { $0.id == "dumbbell-pullover" })
    }

    @Test("[RF-SAU-EXERCICIO-001] C03 Busca no idioma do app")
    func searchInAppLanguage() async throws {
        let w = await World()
        let en = try await w.uc.search("one-arm", filter: .init(), language: .enUS, memberId: World.g)
        #expect(en.contains { $0.id == "one-arm-dumbbell-row" })
        let pt = try await w.uc.search("one-arm", filter: .init(), language: .ptBR, memberId: World.g)
        #expect(!pt.contains { $0.id == "one-arm-dumbbell-row" })
        #expect(ex("one-arm-dumbbell-row").name(.ptBR) == "Remada unilateral com halter")
    }

    @Test("[RF-SAU-EXERCICIO-001] C04 Nada encontrado")
    func nothingFound() async throws {
        let w = await World()
        let found = try await w.uc.search("xyzwq", filter: .init(), language: .ptBR, memberId: World.g)
        #expect(found.isEmpty)
    }

    @Test("[RF-SAU-EXERCICIO-001] C05 Escolher vários para o treino")
    func pickSeveral() async throws {
        let w = await World()
        let legs = await w.workout("w-legs1")
        let items = WorkoutRules.append([ex("one-arm-dumbbell-row"), ex("dumbbell-pullover")], to: legs.items) { "new-\($0)" }
        #expect(items.count == 9)
        #expect(items.suffix(2).map(\.exercise.id) == ["one-arm-dumbbell-row", "dumbbell-pullover"])
        #expect(items.suffix(2).allSatisfy { $0.sets.count == 3 && $0.restSeconds == 90 })
        // DEC-645: 3 × 12 repetições (RN-SAU-TREINO-015), igual ao Android e ao web.
        #expect(items.suffix(2).allSatisfy { $0.sets.allSatisfy { $0.reps == 12 && $0.durationSeconds == nil } })
        let plank = WorkoutRules.newItem(id: "new-plank", exercise: ex("plank"))
        #expect(plank.sets.count == 3 && plank.sets.allSatisfy { $0.durationSeconds == 60 && $0.reps == nil })
        var updated = legs
        updated.items = items
        try await w.uc.updateWorkout(updated, member: w.member(World.g), viewer: w.viewer())
        #expect(await w.workout("w-legs1").exerciseCount == 9)
    }
}
