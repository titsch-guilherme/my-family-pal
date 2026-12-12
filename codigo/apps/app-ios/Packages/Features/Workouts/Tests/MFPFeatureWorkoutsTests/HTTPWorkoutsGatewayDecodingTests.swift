import Foundation
import Testing
@testable import MFPFeatureWorkouts

/// Respostas dos commands do serviço de saúde (DEC-050): `aggregateId` sempre nos que criam e o `result` novo do
/// CopyWorkout.
@Suite struct HTTPWorkoutsGatewayDecodingTests {
    @Test("[RF-SAU-TREINO-003] CreateWorkout devolve o id do treino em aggregateId")
    func createWorkoutId() throws {
        let data = Data(#"{"commandId":"c-1","status":"completed","aggregateId":"01JWORKOUT"}"#.utf8)
        #expect(try HTTPWorkoutsGateway.aggregateId(data) == "01JWORKOUT")
    }

    @Test("[RF-SAU-TREINO-003] Sem aggregateId, a resposta é recusada (não fica o id provisório)")
    func missingId() {
        let data = Data(#"{"commandId":"c-1","status":"accepted"}"#.utf8)
        #expect(throws: WorkoutsError.self) { try HTTPWorkoutsGateway.aggregateId(data) }
    }

    @Test("[RF-SAU-TREINO-016] CopyWorkout do plano: treinos novos e o plano em result")
    func copyPlan() throws {
        let data = Data(#"""
        {"commandId":"c-2","status":"completed","aggregateId":"01JPLAN","result":{"workoutIds":["01JW1","01JW2"],"planId":"01JPLAN"}}
        """#.utf8)
        #expect(try HTTPWorkoutsGateway.copyResult(data) == WorkoutCopy(workoutIds: ["01JW1", "01JW2"], planId: "01JPLAN"))
    }

    @Test("[RF-SAU-TREINO-016] CopyWorkout de um treino: planId nulo")
    func copyWorkout() throws {
        let data = Data(#"""
        {"commandId":"c-3","status":"completed","aggregateId":"01JW3","result":{"workoutIds":["01JW3"],"planId":null}}
        """#.utf8)
        #expect(try HTTPWorkoutsGateway.copyResult(data) == WorkoutCopy(workoutIds: ["01JW3"], planId: nil))
        // O formato antigo ({scope, createdIds, targetMemberId}) não vale mais.
        let old = Data(#"{"commandId":"c-4","status":"completed","result":{"scope":"workout","createdIds":["x"],"targetMemberId":"m"}}"#.utf8)
        #expect(throws: WorkoutsError.self) { try HTTPWorkoutsGateway.copyResult(old) }
    }
}
