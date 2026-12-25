import Foundation
import MFPNavigation
import Testing
@testable import MFPFeatureGoals
@testable import MFPFeatureGoalsFakes

// RF-SAU-PROGRESSO-009 Peso e medidas na unidade do usuário no iOS: o serviço guarda kg e cm com duas casas; a tela
// mostra e recebe lb e in com até uma (RN-SAU-PROGRESSO-012, DEC-647). Os modelos sobre o serviço em memória.

private let g = FakeGoalsGateway.self
private let waist = MeasureKey.catalog("circumference-waist")

/// Each scenario runs with imperial units in its own task: the other suites, in parallel, keep the app's.
@MainActor @Suite struct RfSauProgresso009Tests {
    // The number format follows the texts of the app, which follow the language of the Mac.
    init() { T.portuguese = true }

    @Test("[RF-SAU-PROGRESSO-009] C01 Objetivo de peso em libras") func goalInPounds() async throws {
        try await UnitsInUse.$override.withValue(.imperial) {
            #expect(GFmt.entry(82.4, .bodyWeight, "kg") == "181,7 lb")
            #expect(GFmt.plain(78, "kg", .bodyWeight) == "172 lb")
            let model = ProgressModel(useCases: World().useCases, session: GoalsSession(), subject: .goal(g.weightGoal))
            await model.refresh()
            let goal = try #require(model.goal)
            // O título fica como foi escrito (DEC-650); os valores vão para lb.
            #expect(goal.title == "Chegar a 78 kg")
            #expect(GFmt.entry(goal.currentValue, goal.measure, goal.unit) == "179,5 lb")
        }
    }

    @Test("[RF-SAU-PROGRESSO-009] C02 Registrar peso em libras") func recordInPounds() async throws {
        try await UnitsInUse.$override.withValue(.imperial) {
            let w = World()
            let model = ProgressModel(useCases: w.useCases, session: GoalsSession(), subject: .goal(g.weightGoal))
            await model.refresh()
            model.openNew()
            model.form?.valueText = "180"
            #expect(model.formValue == 81.65)
            #expect(await model.saveForm())
            let entry = try #require(try await w.load().history(of: .bodyWeight).first { $0.date == World.today && $0.value == 81.65 })
            #expect(GFmt.entry(entry.value, entry.measure, entry.unit) == "180,0 lb")
        }
    }

    @Test("[RF-SAU-PROGRESSO-009] C03 Medidas em polegadas") func measuresInInches() async throws {
        try await UnitsInUse.$override.withValue(.imperial) {
            #expect(GFmt.entry(84, waist, "cm") == "33,1 in")
            let model = ProgressModel(useCases: World().useCases, session: GoalsSession(), subject: .measure(waist))
            await model.refresh()
            #expect(GFmt.unit(model.unit, waist) == "in")
        }
    }

    @Test("[RF-SAU-PROGRESSO-009] C04 Gordura, dobras e desempenho não mudam") func otherUnitsStay() async throws {
        try await UnitsInUse.$override.withValue(.imperial) {
            #expect(GFmt.entry(14.9, .catalog("body-fat-percentage"), "%") == "14,9%")
            #expect(GFmt.entry(12, .catalog("skinfold-chest"), "mm") == "12,0 mm")
            #expect(GFmt.plain(25, "min", .performance("Corrida 5 km")) == "25 min")
            // Um objetivo de desempenho em kg fica em kg.
            #expect(GFmt.plain(80, "kg", .performance("Supino")) == "80 kg")
        }
    }

    @Test("[RF-SAU-PROGRESSO-009] C05 Criar objetivo em libras") func createInPounds() async throws {
        try await UnitsInUse.$override.withValue(.imperial) {
            let w = World(viewer: g.marina)
            let form = GoalFormModel(useCases: w.useCases, session: GoalsSession())
            await form.refresh()
            form.type = .bodyWeight
            form.next()
            form.next()
            form.initialText = "190"
            form.targetText = "170"
            let target = try #require(form.targetValue)
            #expect(target == 77.11)
            #expect(GFmt.plain(target, form.unit, form.measure) == "170 lb")
        }
    }
}
