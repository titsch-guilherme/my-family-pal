import Foundation
import Testing
@testable import MFPFeatureGoals
@testable import MFPFeatureGoalsFakes

/// The in-memory service whose read lags behind the commands: a goal created here is not listed until `catchUp()` (the
/// projection of the real service, DEC-372).
actor LaggingGoals: GoalsGateway {
    let inner: FakeGoalsGateway
    private var hidden: Set<String> = []
    init(_ inner: FakeGoalsGateway) { self.inner = inner }

    func catchUp() { hidden = [] }
    var created: [String] { Array(hidden) }

    func viewer() async throws -> HealthViewer { try await inner.viewer() }
    func members(_ familyId: String) async throws -> [HealthMember] { try await inner.members(familyId) }
    func today() async -> Day { await inner.today() }
    func listGoals(_ familyId: String, memberId: String) async throws -> [Goal] {
        try await inner.listGoals(familyId, memberId: memberId).filter { !hidden.contains($0.goalId) }
    }
    func progressHistory(_ familyId: String, memberId: String) async throws -> [ProgressEntry] { try await inner.progressHistory(familyId, memberId: memberId) }
    func assessments(_ familyId: String, memberId: String) async throws -> [BodyAssessment] { try await inner.assessments(familyId, memberId: memberId) }
    func createGoal(_ familyId: String, _ draft: GoalDraft) async throws -> String {
        let id = try await inner.createGoal(familyId, draft)
        hidden.insert(id)
        return id
    }
    func updateGoal(_ familyId: String, goalId: String, _ change: GoalChange) async throws -> GoalUpdateResult { try await inner.updateGoal(familyId, goalId: goalId, change) }
    func deleteGoal(_ familyId: String, goalId: String) async throws { try await inner.deleteGoal(familyId, goalId: goalId) }
    func recordProgress(_ familyId: String, _ draft: EntryDraft) async throws -> RecordResult { try await inner.recordProgress(familyId, draft) }
    func updateEntry(_ familyId: String, entryId: String, value: Double, date: Day, note: String) async throws -> [String] {
        try await inner.updateEntry(familyId, entryId: entryId, value: value, date: date, note: note)
    }
    func deleteEntry(_ familyId: String, entryId: String) async throws { try await inner.deleteEntry(familyId, entryId: entryId) }
    func healthProfile(_ familyId: String, memberId: String) async throws -> HealthProfile { try await inner.healthProfile(familyId, memberId: memberId) }
    func updateHealthProfile(_ familyId: String, memberId: String, _ change: HealthProfileChange) async throws {
        try await inner.updateHealthProfile(familyId, memberId: memberId, change)
    }
    func recordAssessment(_ familyId: String, _ draft: AssessmentDraft) async throws -> AssessmentRecorded { try await inner.recordAssessment(familyId, draft) }
    func deleteAssessment(_ familyId: String, assessmentId: String) async throws { try await inner.deleteAssessment(familyId, assessmentId: assessmentId) }
}

extension FakeGoalsGateway {
    func removeGoals(of member: String) { goals.removeAll { $0.memberId == member } }
}

/// RF-APP-DADOS-006 on Objetivos (RN-APP-DADOS-008, FL-APP-DADOS-03): the goal just created shows on the way back even
/// while the read model does not list it yet, only for the account that created it, and the list settles by itself
/// when the read catches up. Unit level on `GoalsSession`; mocked with the list and form models over the in-memory
/// service.
@MainActor @Suite struct RfAppDados006Tests {
    let fake = FakeGoalsGateway()
    let gateway: LaggingGoals
    let useCases: GoalsUseCases
    let session = GoalsSession()

    init() async {
        await fake.removeGoals(of: FakeGoalsGateway.guilherme)
        gateway = LaggingGoals(fake)
        useCases = GoalsUseCases(gateway: gateway)
    }

    private func load(_ member: String? = nil) async throws -> MemberHealth { try await useCases.load(memberId: member) }

    /// "Novo objetivo" filled with "Correr 5 km" (performance, 2 to 5 km) and saved; the read does not list it yet.
    private func createRun() async -> String? {
        let form = GoalFormModel(useCases: useCases, session: session)
        await form.refresh()
        form.type = .performance
        form.performanceName = "Corrida"
        form.performanceUnit = "km"
        form.initialText = "2"
        form.targetText = "5"
        form.title = "Correr 5 km"
        form.titleEdited = true
        guard await form.save() else { return nil }
        return await gateway.created.first
    }

    private func list() async -> GoalsListModel {
        let m = GoalsListModel(useCases: useCases, session: session)
        await m.refresh()
        return m
    }

    @Test("[RF-APP-DADOS-006] C01 Criar e voltar: the read of the list brings the goal just created")
    func readBringsCreated() async throws {
        let id = try #require(await createRun())
        let d = session.withSaved(try await load())
        #expect(d.goals.map(\.goalId) == [id])
        let g = try #require(d.goal(id))
        #expect(g.title == "Correr 5 km")
        #expect(g.initialValue == 2 && g.targetValue == 5 && g.currentValue == 2)
        #expect(g.status == .active && g.entryCount == 1)
    }

    @Test("[RF-APP-DADOS-006] C01 Criar e voltar: back on the list the goal shows without pulling to refresh, no empty state")
    func listShowsCreated() async throws {
        #expect(await list().data?.goals.isEmpty == true, "empty before")
        _ = try #require(await createRun())
        let back = await list()
        #expect(back.data?.goals.map(\.title) == ["Correr 5 km"])
        #expect(back.data?.goals.isEmpty == false, "the empty state does not show")
    }

    @Test("[RF-APP-DADOS-006] C03 Voltar sem criar: cancelling saves nothing and the list stays as it was")
    func cancelKeepsList() async throws {
        let shown = await list()
        let before = shown.data
        let form = GoalFormModel(useCases: useCases, session: session)
        await form.refresh()
        form.type = .performance
        form.next()
        _ = form.back()
        #expect(session.savedGoals.isEmpty, "nothing created")
        #expect(shown.data == before)
    }

    @Test("[RF-APP-DADOS-006] C03 Voltar sem criar: with nothing saved the read passes through unchanged")
    func nothingSavedPassesThrough() async throws {
        let d = try await load()
        #expect(session.withSaved(d) == d)
    }

    @Test("[RF-APP-DADOS-006] C04 O serviço ainda não mostra o item novo: saved until the read lists it, then once")
    func savedUntilRead() async throws {
        let id = try #require(await createRun())
        #expect(session.withSaved(try await load()).goals.map(\.goalId) == [id], "from what was saved")
        await gateway.catchUp()
        #expect(session.withSaved(try await load()).goals.map(\.goalId) == [id], "from the read, not twice")
        #expect(session.savedGoals.isEmpty, "the read listed it: forgotten")
    }

    @Test("[RF-APP-DADOS-006] C04 O serviço ainda não mostra o item novo: a goal the read never lists leaves after 60 s")
    func leavesAfterWindow() async throws {
        var now = Date(timeIntervalSince1970: 1_000_000)
        session.now = { now }
        _ = try #require(await createRun())
        now = now.addingTimeInterval(GoalsSession.savedGoalWindow - 1)
        #expect(session.withSaved(try await load()).goals.count == 1)
        now = now.addingTimeInterval(2)
        #expect(session.withSaved(try await load()).goals.isEmpty)
    }

    @Test("[RF-APP-DADOS-006] C04 O serviço ainda não mostra o item novo: another account on the device never sees it")
    func otherAccountNeverSees() async throws {
        _ = try #require(await createRun())
        let marina = FakeGoalsGateway(viewer: FakeGoalsGateway.marina)
        await marina.removeGoals(of: FakeGoalsGateway.guilherme)
        let seen = session.withSaved(try await GoalsUseCases(gateway: marina).load(memberId: FakeGoalsGateway.guilherme))
        #expect(seen.goals.isEmpty, "the goal saved by Guilherme is not shown to Marina")
    }

    @Test("[RF-APP-DADOS-006] C04 the list model shows the saved goal and settles when the read catches up")
    func listSettles() async throws {
        let id = try #require(await createRun())
        let shown = await list()
        #expect(shown.data?.goals.map(\.goalId) == [id])
        await gateway.catchUp()
        await shown.refresh()
        #expect(shown.data?.goals.map(\.goalId) == [id])
    }
}
