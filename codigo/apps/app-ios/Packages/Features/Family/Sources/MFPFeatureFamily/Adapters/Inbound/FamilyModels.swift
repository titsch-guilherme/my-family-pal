import Foundation
import MFPAuth
import MFPCommon
import MFPNavigation
import MFPNetworking
import MFPStorage
import Observation

// Estado de tela (UDF) das telas de família. Cada ação devolve se deu certo; a tela decide fechar, navegar ou
// compartilhar. Depois de um command, recarrega na hora (as projeções têm consistência eventual, 03-cqrs-e-eventos).

public enum Load<Value: Equatable & Sendable>: Equatable, Sendable {
    case loading
    case ready(Value)
    case failed(FamilyError)

    public var value: Value? { if case .ready(let v) = self { v } else { nil } }
}

/// Pedido de compartilhamento: `url` nulo = link criado em outro aparelho (RF-IDF-CONVITE-006).
public struct ShareRequest: Identifiable, Equatable, Sendable {
    public let name: String
    public let url: URL?
    public let inviter: String
    /// Name of the family the invite is for: the message carries it (RF-IDF-CONVITE-002 C01, DEC-721).
    public var family: String = ""
    public var id: String { "\(name)|\(url?.absoluteString ?? "-")" }
    public var message: String? { url.map { T.shareMessage(inviter, family, $0.absoluteString) } }
}

/// Estado compartilhado entre as telas do módulo: aviso rápido e a família que a pessoa acabou de deixar.
@Observable @MainActor
public final class FamilyFlash {
    public var toast: String?
    public var leftFamily: String?
    /// Counts the sessions that ended: an open invite stops showing what it read for that person (DIV-2772).
    private(set) var sessionsEnded = 0
    func sessionEnded() {
        toast = nil
        leftFamily = nil
        sessionsEnded += 1
    }
    /// Members removed on this device that the read model may still list for a moment (E2E journey 02 against dev,
    /// 2026-12-13: the list showed the dependent that had just been removed). Each one stays hidden until the read
    /// model drops it or the time passes.
    private(set) var removedMembers: [String: Date] = [:]
    nonisolated static let removedMemberWindow: TimeInterval = 30
    /// The family the person has just left on this device, which the read model may still report for a moment
    /// (E2E journey 03 against dev, 2026-12-14: after "Sair da família" the app opened "Início" of the family left).
    private var familyJustLeft: (id: String, until: Date)?
    /// Until when the family created on this device may still be missing from the read model (E2E journey 01 on iOS
    /// against dev, 2026-12-14: CreateFamily was projected 1.25 s later, the context read in between said "no
    /// family", and Família sent the person back to "Criar sua família").
    private var familyJustCreatedUntil: Date?
    public init() {}

    func familyCreated(now: Date = Date()) { familyJustCreatedUntil = now.addingTimeInterval(Self.removedMemberWindow) }

    /// Whether "no family" in the context may be the read model still behind the family just created.
    func hasJustCreatedFamily(now: Date = Date()) -> Bool { familyJustCreatedUntil.map { $0 > now } ?? false }

    /// A read showed the family: nothing to wait for anymore.
    func familyRead() { familyJustCreatedUntil = nil }

    func familyLeft(_ familyId: String, name: String, now: Date = Date()) {
        leftFamily = name
        familyJustLeft = (familyId, now.addingTimeInterval(Self.removedMemberWindow))
        familyJustCreatedUntil = nil
    }

    /// Whether the context still names the family just left because the read model has not caught up.
    func hasJustLeft(_ familyId: String, now: Date = Date()) -> Bool {
        guard let left = familyJustLeft else { return false }
        return left.id == familyId && left.until > now
    }

    func memberRemoved(_ memberId: String, now: Date = Date()) { removedMembers[memberId] = now.addingTimeInterval(Self.removedMemberWindow) }

    /// A change an accepted command guarantees and that the read model may not show yet (code review of PR 139,
    /// 2026-12-14: in dev the projection took longer than the late reload, and the read brought the old role back).
    enum Change: Equatable {
        case role(memberId: String, MemberRole)
        case memberName(memberId: String, String)
        case familyName(String)
        /// A member just added (dependent, or adult invited with the invite): the family list shows it after the
        /// others on the way back while the read model does not list it yet (RN-APP-DADOS-008, FL-APP-DADOS-03).
        /// `by` = the member signed in who added it: another account on the same device never sees it (review of PR 230).
        case memberAdded(MemberItem, invite: PendingInvite?, by: String)

        /// What the change is about: a newer change to the same thing replaces the older one.
        var subject: String {
            switch self {
            case let .role(memberId, _): "role:\(memberId)"
            case let .memberName(memberId, _): "name:\(memberId)"
            case .familyName: "family-name"
            case let .memberAdded(m, _, _): "added:\(m.memberId)"
            }
        }

        func holds(in data: FamilyData) -> Bool {
            switch self {
            case let .role(memberId, role):
                data.members.first { $0.memberId == memberId }?.role == role && data.family.adminMemberIds.contains(memberId) == (role == .admin)
            case let .memberName(memberId, name): data.members.first { $0.memberId == memberId }?.displayName == name
            case let .familyName(name): data.family.name == name
            case let .memberAdded(m, _, _): data.members.contains { $0.memberId == m.memberId }
            }
        }

        func applied(to m: MemberItem) -> MemberItem {
            switch self {
            case let .role(memberId, role) where m.memberId == memberId:
                MemberItem(memberId: m.memberId, displayName: m.displayName, kind: m.kind, role: role, status: m.status,
                           hasLinkedAccount: m.hasLinkedAccount, isGuardianOf: m.isGuardianOf)
            case let .memberName(memberId, name) where m.memberId == memberId:
                MemberItem(memberId: m.memberId, displayName: name, kind: m.kind, role: m.role, status: m.status,
                           hasLinkedAccount: m.hasLinkedAccount, isGuardianOf: m.isGuardianOf)
            default: m
            }
        }

        func applied(to f: FamilySummary) -> FamilySummary {
            switch self {
            case let .role(memberId, role):
                FamilySummary(familyId: f.familyId, name: f.name,
                              adminMemberIds: f.adminMemberIds.filter { $0 != memberId } + (role == .admin ? [memberId] : []),
                              activeMemberCount: f.activeMemberCount)
            case let .familyName(name):
                FamilySummary(familyId: f.familyId, name: name, adminMemberIds: f.adminMemberIds, activeMemberCount: f.activeMemberCount)
            case .memberName, .memberAdded: f
            }
        }

        func applied(to data: FamilyData) -> FamilyData {
            if case let .memberAdded(m, invite, by) = self {
                guard data.viewer.memberId == by, !data.members.contains(where: { $0.memberId == m.memberId }) else { return data }
                let invites = invite.map { i in data.invites.contains { $0.inviteId == i.inviteId } ? data.invites : data.invites + [i] }
                return FamilyData(context: data.context, viewer: data.viewer, family: data.family, members: data.members + [m],
                                  invites: invites ?? data.invites)
            }
            return FamilyData(context: data.context, viewer: data.viewer, family: applied(to: data.family), members: data.members.map(applied(to:)),
                              invites: data.invites)
        }

        /// How long the change waits for the read model: a member added, as long as on the web and Android (60 s).
        var window: TimeInterval {
            if case .memberAdded = self { return FamilyFlash.addedMemberWindow }
            return FamilyFlash.removedMemberWindow
        }
    }

    private var changes: [String: (change: Change, until: Date)] = [:]

    /// The command was accepted: until a read shows the change, or the time passes, reads are shown with it applied.
    func changed(_ change: Change, now: Date = Date()) {
        changes[change.subject] = (change, now.addingTimeInterval(change.window))
    }

    nonisolated static let addedMemberWindow: TimeInterval = 60

    /// Whether some change made on this device is still waiting for the read model.
    var awaitingChanges: Bool { !changes.isEmpty }

    /// Whether a member added on this device is still shown from what was saved here (no read has listed it).
    var awaitingAddedMembers: Bool { changes.values.contains { if case .memberAdded = $0.change { true } else { false } } }

    /// What was read, with the changes the read model does not show yet applied over it. Forgets the changes the
    /// read confirms and the ones whose time has passed.
    func withChanges(_ data: FamilyData, now: Date = Date()) -> FamilyData {
        changes = changes.filter { $0.value.until > now && !$0.value.change.holds(in: data) }
        return changes.values.reduce(data) { $1.change.applied(to: $0) }
    }

    /// The profile read with the same pending changes (call after `withChanges` of the same read).
    func withChanges(_ profile: MemberProfile) -> MemberProfile {
        MemberProfile(member: changes.values.reduce(profile.member) { $1.change.applied(to: $0) }, email: profile.email)
    }

    /// The members without the ones just removed; forgets the ones the read model no longer lists. Says whether any is still hidden.
    func withoutRemoved(_ members: [MemberItem], now: Date = Date()) -> (members: [MemberItem], hiding: Bool) {
        let listed = Set(members.map(\.memberId))
        removedMembers = removedMembers.filter { listed.contains($0.key) && $0.value > now }
        return (members.filter { removedMembers[$0.memberId] == nil }, !removedMembers.isEmpty)
    }
}

/// Último estado conhecido da família no aparelho (RF-APP-DADOS-001): a tela abre com ele e atualiza em seguida.
struct FamilySnapshot: Codable, Sendable {
    var data: FamilyData
    var profiles: [String: MemberProfile]
    /// Quando os dados vieram do servidor: a hora do aviso "Sem conexão, mostrando dados de {hora}".
    var savedAt: Date
}

/// Dados e conexão das telas da família (00-compartilhado, RF-APP-DADOS-001 a -004; ADR-0042 e ADR-0038).
@MainActor
public final class FamilyDataEnvironment {
    let connectivity: any ConnectivityMonitor
    /// Public: the app hands the same store, erased on sign-out, to the other modules (the menu keeps the shopping list there).
    public let cache: any CacheStore
    let now: () -> Date
    private static let key = "family.snapshot.v1"
    static let inFamilyKey = "family.member.v1"

    public init(connectivity: any ConnectivityMonitor, cache: any CacheStore, now: @escaping () -> Date = Date.init) {
        self.connectivity = connectivity; self.cache = cache; self.now = now
    }

    func read() async -> FamilySnapshot? {
        guard let data = await cache.value(forKey: Self.key) else { return nil }
        return try? JSONDecoder().decode(FamilySnapshot.self, from: data)
    }

    /// In the same store, so signing out and leaving the family erase it too.
    /// `false`: new terms still to accept, so the app does not open with it (RF-IDF-AUTH-011 C03).
    func rememberFamily(_ mayOpen: Bool) async { await cache.set(Data([mayOpen ? 1 : 0]), forKey: Self.inFamilyKey) }

    func hasFamily() async -> Bool { await cache.value(forKey: Self.inFamilyKey) == Data([1]) }

    func write(_ data: FamilyData, profile: MemberProfile? = nil) async -> Date {
        var profiles = await read()?.profiles ?? [:]
        if let profile { profiles[profile.member.memberId] = profile }
        let at = now()
        if let json = try? JSONEncoder().encode(FamilySnapshot(data: data, profiles: profiles, savedAt: at)) {
            await cache.set(json, forKey: Self.key)
        }
        await rememberFamily(!data.context.termsPending)
        return at
    }

    /// The service refused the profile: opened again while the service is busy, it would come back (DIV-2490).
    func forget(profile memberId: String) async {
        guard var kept = await read(), kept.profiles.removeValue(forKey: memberId) != nil, let json = try? JSONEncoder().encode(kept) else { return }
        await cache.set(json, forKey: Self.key)
    }

    /// The person is no longer in the family: neither it nor its profiles open from the device.
    func forgetFamily() async {
        await cache.set(Data(), forKey: Self.key)
        await rememberFamily(false)
    }
}

/// "14:32" no formato do aparelho.
func dataTime(_ date: Date?) -> String {
    // In the app language's format, as on the Home (18:42 in Portuguese, 6:42 PM in English).
    let locale = Locale(identifier: T.portuguese ? "pt_BR" : "en_US")
    return date.map { $0.formatted(Date.FormatStyle(date: .omitted, time: .shortened).locale(locale)) } ?? ""
}

private func asFamilyError(_ error: Error) -> FamilyError { error as? FamilyError ?? FamilyError(.network) }

/// Base: ocupado, erro da última ação e a execução de um command.
@Observable @MainActor
public class FamilyActionModel {
    public internal(set) var busy = false
    public var actionError: FamilyError?
    let useCases: FamilyUseCases
    let flash: FamilyFlash
    let env: FamilyDataEnvironment?
    /// Atualização pedida pela pessoa em andamento (só o indicador discreto, APP-P-10).
    public private(set) var refreshing = false
    /// Hora dos dados na tela (RN-APP-DADOS-004).
    public internal(set) var savedAt: Date?
    /// Conta as atualizações pedidas que terminaram: a tela anuncia "Atualizado", ou a falha (RF-APP-DADOS-002 C04).
    public private(set) var refreshedCount = 0
    /// A última leitura falhou (servidor fora, 5xx, rede sem internet) e a tela continua com os dados que tinha: o
    /// aviso com a hora deles (APP-P-10, DEC-415). Some na próxima leitura que der certo (CMP-003 do cr01).
    public internal(set) var refreshFailed = false
    /// Registration of the reconnect refresh: dropped with the model, so screens that closed stop refreshing (CMP-006).
    @ObservationIgnored private var reconnect: ReconnectRegistration?

    init(useCases: FamilyUseCases, flash: FamilyFlash, env: FamilyDataEnvironment? = nil) {
        self.useCases = useCases; self.flash = flash; self.env = env
        // RF-APP-DADOS-003 C02: a conexão voltou → atualiza sozinha.
        reconnect = env?.connectivity.onReconnect { [weak self] in Task { await self?.refresh() } }
    }

    /// Há conexão (RF-APP-DADOS-003/-004); sem ambiente, sempre.
    public var isOnline: Bool { env?.connectivity.isOnline ?? true }

    /// "Sem conexão, mostrando dados de 14:32" com dados na tela e sem rede; `nil` com conexão.
    /// "Não foi possível atualizar, mostrando dados de 14:32" quando a última leitura falhou com dados na tela.
    public func offlineText(hasData: Bool) -> String? {
        guard hasData else { return nil }
        if !isOnline { return T.dataOfflineShowing(dataTime(savedAt)) }
        return refreshFailed ? T.dataRefreshFailedShowing(dataTime(savedAt)) : nil
    }

    /// What the screen reader hears when a refresh the person asked for ends.
    public var refreshedAnnouncement: String { refreshFailed ? T.dataRefreshFailedShowing(dataTime(savedAt)) : T.dataRefreshed }

    func refresh() async {}

    /// After a read that failed with `familyId` on screen: the refusal of the family itself, which then leaves the device.
    /// The account can fail while the service already refuses the person who was removed, and the 403 of one list alone
    /// (the invites, for who is no longer an admin) does not say that they left. `nil`: what is on screen stays.
    func refusal(of familyId: String?) async -> FamilyError? {
        guard let familyId, isOnline else { return nil }
        do { _ = try await useCases.gateway.getFamily(familyId); return nil } catch {
            let e = asFamilyError(error)
            guard e.memberIsGone else { return nil }
            await env?.forgetFamily()
            return e
        }
    }

    /// Puxar para atualizar (RF-APP-DADOS-002): uma de cada vez; sem conexão, avisa com a hora dos dados.
    public func userRefresh() async {
        guard isOnline else { flash.toast = T.dataOfflinePull(dataTime(savedAt)); return }
        guard !refreshing else { return }
        refreshing = true
        defer { refreshing = false }
        await refresh()
        refreshedCount += 1
    }

    /// RF-APP-DADOS-004: ações que mudam dados da família exigem conexão; sem ela, avisa e nada é enfileirado.
    @discardableResult
    public func requireOnline() -> Bool {
        if !isOnline { flash.toast = T.dataOfflineAction }
        return isOnline
    }

    /// How long the list waits to ask again while it still hides a member the read model has not dropped.
    var settledReloadDelay: Duration = .seconds(3)

    /// Waits between the reloads that follow a write, while the read model has not shown it: short first, so a fast
    /// projection costs one read, and longer after, so a slow one (dev under load) is still caught.
    var settleDelays: [Duration] = [.seconds(1), .seconds(2), .seconds(4), .seconds(8)]

    /// How a wait between reloads passes. The tests replace it, so they follow the waits without depending on real
    /// time (a test that slept and counted was flaky on a busy machine).
    var settleSleep: @Sendable (Duration) async -> Void = { try? await Task.sleep(for: $0) }

    /// The reloads that follow the last write. It ends when a read shows the write or after the last wait.
    private(set) var settling: Task<Void, Never>?

    /// Counts the reads that brought something different from what was on screen: a read that changed after a write
    /// is the read model catching up.
    var readChanges = 0

    /// `loadFamily`, asked again with the settle waits while the context still lacks the family created on this
    /// device. If it never shows, the load fails (the screen offers to try again) instead of answering "no family",
    /// which sends the person to "Criar sua família".
    func loadFamilyOnceProjected(opening: (@MainActor (FamilyOpening) -> Void)? = nil) async throws -> FamilyData? {
        var data = try await useCases.loadFamily(opening: opening)
        for delay in settleDelays where data == nil && flash.hasJustCreatedFamily() {
            await settleSleep(delay)
            data = try await useCases.loadFamily(opening: opening)
        }
        if data != nil { flash.familyRead() } else if flash.hasJustCreatedFamily() { throw FamilyError.familyNotProjected }
        return data
    }

    /// Roda o command; sucesso → recarrega e devolve o valor; falha → `actionError` (se `handle` não tratar).
    /// `optimistic`: the screen already shows what the command guarantees, so only a late reload runs (an immediate
    /// one could bring back the old projection and undo it).
    /// `confirmed`: what the screen shows once the read has the command's own effect. Without it any change ends the
    /// reloads, the late effect of an earlier command included.
    /// `endsAccount`: the command ended the account, so nothing is read again: a slow answer would hold the person on
    /// the screen of an account that no longer exists (DIV-553).
    func act<V: Sendable>(
        _ block: () async throws -> V, handle: (FamilyError) -> Bool = { _ in false }, optimistic: (() -> Void)? = nil,
        confirmed: (@MainActor @Sendable (V) -> Bool)? = nil, endsAccount: Bool = false
    ) async -> V? {
        guard !busy, requireOnline() else { return nil }
        busy = true
        actionError = nil
        defer { busy = false }
        do {
            let versionedBefore = await useCases.gateway.versionedCommands()
            let value = try await block()
            if endsAccount { return value }
            if await useCases.gateway.versionedCommands() > versionedBefore {
                // ADR-0078: the command said which versions it wrote, and the gateway's reads wait for them. One read
                // is exact, whatever else changed meanwhile; nothing is guessed by time.
                if let optimistic {
                    optimistic()
                    settling = Task { [weak self] in await self?.refresh() }
                } else {
                    await refresh()
                }
                return value
            }
            // Without `optimistic` the reload is immediate. The read model may still be behind then, so the reload
            // repeats with growing waits until a read shows the write (E2E journey 03 against dev, 2026-12-14).
            let mark = readChanges
            if let optimistic { optimistic() } else { await refresh() }
            let waited = optimistic != nil
            let sleep = settleSleep
            settling = Task { [weak self] in
                for delay in self?.settleDelays ?? [] {
                    // Optimistic: done once no change is waiting for the read model. Otherwise: once a read differs
                    // from what the screen had before the write, or shows what `confirmed` asks for.
                    guard let self, waited ? self.flash.awaitingChanges : confirmed.map({ !$0(value) }) ?? (self.readChanges == mark) else { return }
                    await sleep(delay)
                    await self.refresh()
                }
            }
            return value
        } catch {
            let e = asFamilyError(error)
            if !handle(e) { actionError = e }
            // Removed by an administrator while the screen was open: reading again finds no family, and the person
            // goes to "Criar sua família", which says which one it was (RF-IDF-FAMILIA-006 C01).
            if e.kind == .forbidden, e.code == "not-a-family-member" { await refresh() }
            return nil
        }
    }
}

/// Selo de Família na navegação (RF-APP-NAV-006): quantos convites falharam e o texto para o leitor de tela.
enum FamilyBadge {
    static func make(count: Int) -> DestinationBadge? {
        guard count > 0 else { return nil }
        return DestinationBadge(count: count, label: count == 1 ? T.familyBadgeInviteFailedOne : T.familyBadgeInviteFailedMany("\(count)"))
    }
}

/// Tela Família (RF-IDF-FAMILIA-002/-003, RF-IDF-CONVITE-003).
@Observable @MainActor
public final class FamilyListModel: FamilyActionModel {
    public private(set) var state: Load<FamilyData> = .loading {
        didSet { if let data = state.value { publishBadge(data) } }
    }
    /// The header and the action of the first load, known before the members (DadosEConexao · primeiraVez).
    private(set) var opening: FamilyOpening?
    /// What the TopBar and the dock show: the loaded family, or the one just known while the members load.
    var header: FamilyOpening? {
        switch state {
        case .ready(let data): FamilyOpening(viewer: data.viewer, family: data.family)
        case .loading: opening
        case .failed: nil
        }
    }
    /// Conta sem família: a tela leva a "Criar sua família".
    public private(set) var noFamily = false

    /// Onde o selo de Família é publicado (a navegação do app lê `DestinationBadges.shared`; os testes trocam).
    @ObservationIgnored public var publishFamilyBadge: @MainActor (DestinationBadge?) -> Void = { DestinationBadges.shared.publish(.family, $0) }

    /// Selo de Família na navegação (RF-APP-NAV-006): convites que falharam; some quando resolvidos.
    private func publishBadge(_ data: FamilyData) {
        publishFamilyBadge(FamilyBadge.make(count: FamilyRules.failedInviteCount(data.invites, isAdmin: data.viewer.isAdmin)))
    }

    /// RF-APP-DADOS-001: abre com o que está guardado no aparelho e atualiza em seguida.
    public func load() async {
        if state.value == nil, let snap = await env?.read() {
            state = .ready(snap.data)
            savedAt = snap.savedAt
        }
        await refresh()
    }

    override public func refresh() async {
        do {
            if let loaded = try await loadFamilyOnceProjected(opening: { [weak self] in self?.opening = $0 }) {
                let shown = flash.withoutRemoved(loaded.members)
                let listed = shown.hiding
                    ? FamilyData(context: loaded.context, viewer: loaded.viewer, family: loaded.family, members: shown.members, invites: loaded.invites)
                    : loaded
                // A read that still lacks a change made on this device does not undo it on screen.
                let data = flash.withChanges(listed)
                if state != .ready(data) { readChanges += 1 }
                state = .ready(data)
                refreshFailed = false
                if let env { savedAt = await env.write(data) }
                if shown.hiding || flash.awaitingAddedMembers {
                    // The read model has not caught up (a member removed still listed, or one added not yet listed):
                    // ask again once it has had time to.
                    let delay = settledReloadDelay
                    Task { [weak self] in
                        try? await Task.sleep(for: delay)
                        await self?.refresh()
                    }
                }
            } else { noFamily = true }
        } catch {
            if state.value == nil { state = .failed(asFamilyError(error)) }
            else if let refused = await refusal(of: state.value?.viewer.familyId) { state = .failed(refused) }
            else { refreshFailed = true }
        }
    }

    public func rename(_ name: String) async -> Bool {
        // From the header: the pencil is there before the members (DadosEConexao · primeiraVez).
        guard let id = header?.viewer.familyId else { return false }
        // RF-IDF-FAMILIA-003: the new name shows at once, even while the projection still holds the old one
        // (E2E journey 02 against dev, 2026-12-13).
        return await act({ try await useCases.renameFamily(id, name: name) }, optimistic: { [self] in
            let change = FamilyFlash.Change.familyName(FamilyRules.normalizeName(name))
            flash.changed(change)
            if let now = state.value {
                state = .ready(change.applied(to: now))
            } else if let known = opening {
                opening = FamilyOpening(viewer: known.viewer, family: change.applied(to: known.family))
            }
        }) != nil
    }
}

/// Perfil de adulto, dependente ou pendente (RF-IDF-FAMILIA-004 a -008, RF-IDF-MEMBRO-*, RF-IDF-CONVITE-005 a -008).
@Observable @MainActor
public final class MemberModel: FamilyActionModel {
    public struct Content: Equatable, Sendable {
        public let data: FamilyData
        public let profile: MemberProfile
        public var member: MemberItem { profile.member }
        public var own: Bool { member.memberId == data.viewer.memberId }

        /// The same content with a change made on this device: in the profile, in the member list and in the family.
        func with(_ change: FamilyFlash.Change) -> Content {
            Content(data: change.applied(to: data), profile: MemberProfile(member: change.applied(to: profile.member), email: profile.email))
        }
    }

    public let memberId: String
    private let session: any SessionProvider
    public private(set) var state: Load<Content> = .loading
    public private(set) var noFamily = false
    /// Pede login de novo para excluir a conta (RF-IDF-AUTH-010 C04).
    public var needsReauth = false
    public var share: ShareRequest?

    init(memberId: String, useCases: FamilyUseCases, flash: FamilyFlash, session: any SessionProvider, env: FamilyDataEnvironment? = nil) {
        self.memberId = memberId
        self.session = session
        super.init(useCases: useCases, flash: flash, env: env)
    }

    /// RF-APP-DADOS-001: o perfil guardado aparece na hora; a atualização vem em seguida.
    public func load() async {
        if state.value == nil, let snap = await env?.read(), let profile = snap.profiles[memberId] {
            state = .ready(Content(data: snap.data, profile: profile))
            savedAt = snap.savedAt
        }
        await refresh()
    }

    override public func refresh() async {
        do {
            guard let data = try await loadFamilyOnceProjected() else { noFamily = true; return }
            let read: MemberProfile
            do { read = try await profileOnceProjected(data.viewer.familyId) } catch {
                let e = asFamilyError(error)
                guard e.memberIsGone else { throw error }
                await env?.forget(profile: memberId)
                state = .failed(e)
                return
            }
            // A read that still lacks a change made on this device does not undo it on screen.
            let content = Content(data: flash.withChanges(data), profile: flash.withChanges(read))
            if state != .ready(content) { readChanges += 1 }
            state = .ready(content)
            refreshFailed = false
            if let env { savedAt = await env.write(content.data, profile: content.profile) }
        } catch {
            // A failure that passes keeps the profile on screen, with the notice (RF-APP-DADOS-003, APP-P-10).
            if state.value == nil { state = .failed(asFamilyError(error)) }
            else if let refused = await refusal(of: state.value?.data.viewer.familyId) { state = .failed(refused) }
            else { refreshFailed = true }
        }
    }

    /// How many times, and how far apart, a profile that is not on screen yet is asked for again when the read model
    /// answers "not found": a member that was just created opens before the projection has it (E2E journey 02 against
    /// dev, 2026-12-13). After that, the member really does not exist.
    static let notFoundRetries = 4
    static let notFoundRetryDelay: Duration = .milliseconds(700)

    private func profileOnceProjected(_ familyId: String) async throws -> MemberProfile {
        var left = state.value == nil ? Self.notFoundRetries : 0
        while true {
            do { return try await useCases.gateway.getMemberProfile(familyId, memberId: memberId) } catch {
                guard left > 0, asFamilyError(error).kind == .notFound else { throw error }
                left -= 1
                try? await Task.sleep(for: Self.notFoundRetryDelay)
            }
        }
    }

    private var content: Content? { state.value }
    private var inviter: String { FamilyRules.firstName(content?.data.context.displayName ?? "") }
    private var familyName: String { content?.data.family.name ?? "" }

    public func rename(_ name: String) async -> Bool {
        guard let c = content else { return false }
        // RF-IDF-MEMBRO-009: the new name shows at once, even while the projection still holds the old one
        // (manual test of 2026-12-13, B4).
        return await act({ try await useCases.rename(c.data.viewer.familyId, memberId: memberId, name: name) }, optimistic: { [self] in
            guard let now = content else { return }
            let change = FamilyFlash.Change.memberName(memberId: memberId, FamilyRules.normalizeName(name))
            flash.changed(change)
            state = .ready(now.with(change))
        }) != nil
    }

    /// The dependent's training defaults, for the guardian to change (RF-SAU-TREINO-019 C05).
    func trainingDefaults() -> TrainingDefaultsModel? {
        guard let c = content, c.member.kind == .dependent, c.data.viewer.isGuardian else { return nil }
        return TrainingDefaultsModel(useCases: useCases, familyId: c.data.viewer.familyId, memberId: memberId, dependentName: c.member.displayName)
    }

    public func changeRole(_ role: MemberRole) async -> Bool {
        guard let c = content else { return false }
        // RF-IDF-FAMILIA-004/-005: the new role shows at once, even while the projection still holds the old one
        // (E2E journey 03 against dev, 2026-12-14: the profile kept "Membro" after the promotion was accepted).
        return await act({ try await useCases.changeRole(c.data.viewer.familyId, memberId: memberId, role: role) }, optimistic: { [self] in
            guard let now = content else { return }
            let change = FamilyFlash.Change.role(memberId: memberId, role)
            flash.changed(change)
            state = .ready(now.with(change))
        }) != nil
    }

    /// Devolve se deu certo; a tela volta para a lista.
    public func remove() async -> Bool {
        guard let c = content else { return false }
        let ok = await act { try await useCases.removeMember(c.data.viewer.familyId, memberId: memberId) } != nil
        if ok { flash.memberRemoved(memberId) }
        if ok && c.member.kind == .dependent { flash.toast = T.dependentRemoved(c.member.displayName) }
        return ok
    }

    /// RF-IDF-FAMILIA-008: depois de sair, "Criar sua família" mostra de qual família saiu.
    public func leave() async -> Bool {
        guard let c = content else { return false }
        let ok = await act { try await useCases.leaveFamily(c.data.viewer.familyId) } != nil
        if ok {
            await env?.cache.removeAll()  // what the device has is of the family just left, the shopping list too
            flash.familyLeft(c.data.viewer.familyId, name: c.data.family.name); noFamily = true
        }
        return ok
    }

    public func signOut() async { await session.signOut() }

    public func deleteAccount() async {
        let ok = await act({ try await useCases.deleteAccount() }, handle: { error in
            guard error.code == FamilyError.reauthenticationRequired else { return false }
            needsReauth = true
            return true
        }, endsAccount: true) != nil
        if ok { await session.signOut() }
    }

    public func reauthenticate() async {
        needsReauth = false
        actionError = nil
        // FL-IDF-AUTH-05 E1: refused, or with another account. Closing the browser changes nothing (A3); without network it
        // is the connection that failed.
        let outcome = await session.reauthenticate()
        if outcome == .refused { actionError = .reauthenticationRefused }
        if outcome == .failed { actionError = FamilyError(.network) }
    }

    private func request(_ link: InviteLink) { share = ShareRequest(name: content?.member.displayName ?? "", url: link.url, inviter: inviter, family: familyName) }

    /// Pede ao serviço o mesmo link (RF-IDF-CONVITE-006); se não vier, a folha mostra "link indisponível".
    public func shareAgain(_ invite: PendingInvite) async {
        guard let c = content else { return }
        let url = try? await useCases.gateway.getInviteShareLink(c.data.viewer.familyId, inviteId: invite.inviteId)
        share = ShareRequest(name: c.member.displayName, url: url, inviter: inviter, family: familyName)
    }

    public func renewInvite() async {
        // A new link invite replaces the expired one; RenewInvite is only for a pending member (RN-IDF-CONVITE-009).
        if content?.member.kind == .dependent { return await inviteAccountLink() }
        guard let c = content, let link = await act({ try await useCases.renewInvite(c.data.viewer.familyId, memberId: memberId) }, confirmed: pending) else { return }
        request(link)
    }

    public func inviteAccountLink() async {
        guard let c = content, let link = await act({ try await useCases.inviteAccountLink(c.data.viewer.familyId, memberId: memberId) }, confirmed: pending) else { return }
        request(link)
    }

    /// The new invite is on the screen. "Something changed" is not enough: the late effect of unlinking ended the
    /// reloads, and the profile kept "Sem conta" (E2E journey 03 against dev, 2026-12-16).
    private func pending(_ link: InviteLink) -> Bool {
        content?.data.invites.contains { $0.inviteId == link.inviteId && $0.state == .open } ?? false
    }

    /// Cancela o convite; com `leaveScreen`, avisa e devolve `true` para a tela voltar.
    public func revokeInvite(_ invite: PendingInvite, leaveScreen: Bool) async -> Bool {
        guard let c = content else { return false }
        let ok = await act { try await useCases.revokeInvite(c.data.viewer.familyId, inviteId: invite.inviteId) } != nil
        // RF-IDF-CONVITE-007: the pending member leaves the list at once, even while the read model still lists it
        // (E2E journey 03 against dev, 2026-12-14: the list showed the invite that had just been cancelled).
        if ok && leaveScreen { flash.memberRemoved(memberId); flash.toast = T.pendingCancelled }
        return ok
    }

    public func unlink() async {
        guard let c = content else { return }
        _ = await act { try await useCases.unlinkAccount(c.data.viewer.familyId, memberId: memberId) }
    }

    public func convertToAdult() async {
        guard let c = content else { return }
        _ = await act { try await useCases.convertToAdult(c.data.viewer.familyId, memberId: memberId) }
    }
}

/// Ação oferecida no perfil de um membro (o botão da tela). O serviço verifica cada uma de novo.
public enum ProfileAction: Sendable, Equatable {
    // Próprio perfil de adulto
    case editName, demoteSelf, leave, signOut, deleteAccount
    // Outro adulto, para administradores
    case promote, demote, remove
    // Membro pendente
    case shareInvite, renewInvite, fixName, cancelInvite
    // Conta Google do dependente, para o responsável
    case shareLink, shareLinkAgain, renewLink, cancelLink, unlink, convert
}

/// Situação da conta Google de um dependente (RF-IDF-MEMBRO-004).
public enum DependentLink: Sendable, Equatable { case none, pending, expired, linked }

extension MemberModel.Content {
    public var onlyAdmin: Bool { FamilyRules.isOnlyAdmin(data.family, memberId: member.memberId) }
    public var onlyActiveAdult: Bool { FamilyRules.isOnlyActiveAdult(data.members, memberId: member.memberId) }
    public var joinInvite: PendingInvite? { FamilyRules.invite(of: data.invites, memberId: member.memberId, type: .join) }
    public var linkInvite: PendingInvite? { FamilyRules.invite(of: data.invites, memberId: member.memberId, type: .link) }

    public var dependentLink: DependentLink {
        if member.hasLinkedAccount { return .linked }
        guard let link = linkInvite else { return .none }
        return link.state == .open ? .pending : .expired
    }

    /// E-mail da conta Google vinculada ao dependente, para o responsável (RF-IDF-MEMBRO-004 C03).
    public var linkedEmail: String? { member.kind == .dependent && member.hasLinkedAccount ? profile.email : nil }

    /// Ações que o perfil mostra, pelo papel de quem vê (RN-IDF-MEMBRO-012).
    public var actions: [ProfileAction] {
        if member.status == .pending {
            let invite = joinInvite
            return (invite.map { [$0.state == .expired ? .renewInvite : .shareInvite] } ?? []) + [.fixName] + (invite == nil ? [] : [.cancelInvite])
        }
        if member.kind == .dependent {
            // Every active adult is a guardian of the dependent (RN-IDF-MEMBRO-004, DIV-015). The dependent with a linked
            // account, on their own profile, can only sign out (RF-IDF-AUTH-008, RN-IDF-AUTH-010, RN-IDF-MEMBRO-007).
            guard data.viewer.isGuardian else { return own ? [.signOut] : [] }
            let account: [ProfileAction] = switch dependentLink {
            case .none: [.shareLink]
            case .pending: [.shareLinkAgain, .cancelLink]
            case .expired: [.renewLink, .cancelLink]
            case .linked: [.unlink, .convert]
            }
            return account + [.editName, .remove]
        }
        if own {
            return [.editName] + (member.role == .admin && !onlyAdmin ? [.demoteSelf] : []) + [.leave, .signOut, .deleteAccount]
        }
        guard data.viewer.isAdmin else { return [] }
        return [member.role == .admin ? .demote : .promote, .remove]
    }

    /// Itens da confirmação reforçada de "Excluir conta" quando a família deixa de existir (único administrador ou
    /// único adulto ativo, RF-IDF-AUTH-010 C03): quem perde o acesso e o que é excluído. `nil` = confirmação simples.
    public var deleteFamilyItems: [String]? {
        guard own, onlyAdmin || onlyActiveAdult else { return nil }
        let adults = FamilyRules.activeAdults(data.members).filter { $0.memberId != member.memberId }.map(\.displayName)
        let dependents = data.members.filter { $0.kind == .dependent }.map(\.displayName)
        return [T.adultDeleteFamilyItem1(data.family.name),
                adults.isEmpty ? T.adultDeleteFamilyPendingInvites : T.adultDeleteFamilyLosingAccess(adults.joined(separator: ", ")),
                dependents.isEmpty ? T.adultDeleteFamilyDeletedNoDependents : T.adultDeleteFamilyDeleted(dependents.joined(separator: ", ")),
                T.adultDeleteFamilyCantUndo]
    }
}

/// Adicionar membro (RF-IDF-CONVITE-001/-002, RF-IDF-MEMBRO-001).
@Observable @MainActor
public final class AddMemberModel: FamilyActionModel {
    public enum Outcome: Equatable, Sendable {
        case shared(ShareRequest)
        case dependent(memberId: String)
    }

    public var name = ""
    public var dependent = false
    /// A member without the admin role adds only dependents, without the "É dependente" checkbox (Convite `membro`, DIV-015).
    public private(set) var onlyDependent = false
    public var addsDependent: Bool { onlyDependent || dependent }
    public var valid: Bool { FamilyRules.isValidName(name) }

    /// Reads the role of whoever opens the form (the server decides; the screen only hides the checkbox).
    public func prepare() async {
        guard let context = try? await useCases.gateway.getMyContext(), let viewer = FamilyRules.viewer(of: context) else { return }
        onlyDependent = !viewer.isAdmin
    }

    public func submit() async -> Outcome? {
        guard valid else { return nil }
        let clean = FamilyRules.normalizeName(name)
        // Sem conexão, a tela avisa e mantém o formulário preenchido (RF-IDF-CONVITE-002 C03).
        let current: MyContext?
        do { current = try await useCases.gateway.getMyContext() } catch { actionError = asFamilyError(error); return nil }
        guard let context = current, let viewer = FamilyRules.viewer(of: context) else { return nil }
        if dependent || !viewer.isAdmin {
            guard let id = await act({ try await useCases.addDependent(viewer.familyId, name: clean) }) else { return nil }
            flash.changed(.memberAdded(MemberItem(memberId: id, displayName: clean, kind: .dependent, role: nil, status: .active, isGuardianOf: true),
                                       invite: nil, by: viewer.memberId))
            flash.toast = T.addDependentCreated(clean)
            return .dependent(memberId: id)
        }
        guard let link = await act({ try await useCases.inviteAdult(viewer.familyId, name: clean) }) else { return nil }
        flash.changed(.memberAdded(MemberItem(memberId: link.memberId, displayName: clean, kind: .adult, role: .member, status: .pending),
                                   invite: PendingInvite(inviteId: link.inviteId, type: link.type, targetMemberId: link.memberId,
                                                         invitedName: clean, state: .open, expiresAt: link.expiresAt),
                                   by: viewer.memberId))
        flash.toast = T.familyAfterShare(clean)
        return .shared(ShareRequest(name: clean, url: link.url, inviter: FamilyRules.firstName(context.displayName),
                                    family: context.family?.name ?? ""))
    }
}

/// Criar sua família (RF-IDF-FAMILIA-001, RF-IDF-AUTH-005/-008).
@Observable @MainActor
public final class CreateFamilyModel: FamilyActionModel {
    public enum Next: Equatable, Sendable { case terms, home }
    public private(set) var state: Load<String> = .loading
    public private(set) var next: Next?
    public var name = ""
    private let session: any SessionProvider
    private var created = false
    /// New terms still to accept at the last reading: the app does not open without a connection before them (RF-IDF-AUTH-011 C03).
    private var termsPending = false

    init(useCases: FamilyUseCases, flash: FamilyFlash, session: any SessionProvider, env: FamilyDataEnvironment? = nil) {
        self.session = session
        super.init(useCases: useCases, flash: flash, env: env)
    }

    /// The family the person is no longer in: the one just left here, or the one someone else removed them from.
    public var leftFamily: String? { flash.leftFamily ?? removedFrom }
    private var removedFrom: String?

    /// Whether an account created in this run still waits for a read, and how a read that shows it says so
    /// (`NewAccount`; the tests replace them).
    var newAccountAwaitingRead: @MainActor (String?) -> Bool = { NewAccount.awaitingRead(for: $0) }
    var newAccountRead: @MainActor () -> Void = { NewAccount.awaitingRead = false }

    override public func refresh() async {
        do {
            // Right after the terms were accepted the read model may not have the account yet. Going back to the
            // terms then left the person there with the account created and no notice (E2E journey 01 against dev,
            // 2026-12-14: the projection took 9.5 s). So "no account" is asked again with the settle waits, the
            // screen loading, and after the last one it is a failed load, with "Tentar de novo". Without a new
            // account, no account goes to the terms as before.
            // Only for the person who accepted them: someone else on the same device goes to the terms.
            let awaited = newAccountAwaitingRead(await session.currentSession()?.userId)
            var read = try await useCases.gateway.getMyContext()
            for delay in settleDelays where read == nil && awaited {
                state = .loading
                await settleSleep(delay)
                read = try await useCases.gateway.getMyContext()
            }
            guard let context = read else {
                if awaited { state = .failed(FamilyError(.notFound, "account-not-registered")) } else { next = .terms }
                return
            }
            if awaited { newAccountRead() }
            termsPending = context.termsPending
            // RF-IDF-FAMILIA-008: who has just left sees "Criar sua família", even while the context still names the family.
            if let family = context.family, !created, !flash.hasJustLeft(family.familyId) { next = .home; return }
            if name.isEmpty { name = T.createDefaultName(FamilyRules.firstName(context.displayName)) }
            removedFrom = context.removedFromFamilyName
            state = .ready(context.displayName)
        } catch {
            state = .failed(asFamilyError(error))
        }
    }

    public func create() async {
        guard FamilyRules.isValidName(name) else { return }
        created = true
        if await act({ try await useCases.createFamily(name: name) }) != nil {
            await env?.rememberFamily(!termsPending)  // the read model may take a while to have it (DIV-2210)
            flash.familyCreated()
            flash.leftFamily = nil
            next = .home
        } else {
            created = false
        }
    }

    public func signOut() async { await session.signOut() }
}

/// Aceitar convite (RF-IDF-CONVITE-004 e -009 a -014).
@Observable @MainActor
public final class InviteModel: FamilyActionModel {
    public enum State: Equatable, Sendable {
        case loading, networkError, unavailable, alreadyMember
        /// Sem sessão: "Entrar com Google e aceitar".
        case signedOut(InvitePreview)
        /// Com sessão e sem família (ou ainda sem conta: `registered = false`).
        case ready(InvitePreview, registered: Bool)
        /// Já está em outra família (RF-IDF-CONVITE-013).
        case otherFamily(InvitePreview, data: FamilyData, blocked: Bool, onlyAdult: Bool)
        /// Convite de vínculo aberto por uma conta que já tem família.
        case linkInFamily(InvitePreview)
    }

    public let token: String
    private let session: any SessionProvider
    public private(set) var state: State = .loading
    public private(set) var accepted = false
    private let cache: (any CacheStore)?
    /// Without a session there is no app to go to, only the intro under the invite.
    public private(set) var signedIn = false
    private var mustSwitch = false
    /// The reading in course: one that began with the previous person does not answer over the invite of who is here now.
    private var reading = 0
    /// How many sessions ended with the invite open: what was asked in one of them says nothing to who is here now (DIV-2617).
    private var ended = 0
    private var autoAccept = false
    /// New terms still to accept at the last reading: the app does not open without a connection before them (RF-IDF-AUTH-011 C03).
    private var termsPending = false
    /// The terms in force at the last reading, which whoever has no account yet accepts with the invite (DIV-2765).
    private var termsInForce = currentTermsVersion

    init(token: String, useCases: FamilyUseCases, flash: FamilyFlash, session: any SessionProvider, cache: (any CacheStore)? = nil) {
        self.token = token
        self.session = session
        self.cache = cache
        super.init(useCases: useCases, flash: flash)
    }

    override public func refresh() async {
        reading += 1
        let mine = reading
        let hasSession = await session.currentSession() != nil
        guard reading == mine else { return }
        signedIn = hasSession
        let read = try? await useCases.invitePreview(token)
        guard reading == mine else { return }
        guard let preview = read else { state = .networkError; return }
        guard case let .valid(type, familyName, _, _) = preview else { state = .unavailable; return }
        guard signedIn else { state = .signedOut(preview); return }
        let account: ContextReading
        do { account = try await useCases.gateway.readContext() } catch {
            if reading == mine { state = .networkError }
            return
        }
        guard reading == mine else { return }
        let context = account.context
        termsInForce = account.termsInForce
        termsPending = context?.termsPending ?? false
        guard let current = context?.family else {
            state = .ready(preview, registered: context != nil)
            // Terms other than this build's are not accepted for who has no account yet: the invite stays open with their links
            // and waits for the touch (DEC-2766).
            let alone = autoAccept && (context != nil || termsInForce == currentTermsVersion)
            autoAccept = false
            if alone { await accept() }
            return
        }
        if type == .link { state = .linkInFamily(preview); return }
        // A prévia pública não traz o id da família: com o mesmo nome, tenta aceitar e o serviço responde.
        if !mustSwitch && familyName == current.name { state = .ready(preview, registered: true); return }
        let family = try? await useCases.loadFamily()
        guard reading == mine else { return }
        guard let data = family else { state = .networkError; return }
        let onlyAdult = FamilyRules.isOnlyActiveAdult(data.members, memberId: data.viewer.memberId)
        let blocked = FamilyRules.isOnlyAdmin(data.family, memberId: data.viewer.memberId) && !onlyAdult
        state = .otherFamily(preview, data: data, blocked: blocked, onlyAdult: onlyAdult)
    }

    /// "Entrar com Google e aceitar": depois do login, aceita sem segundo toque (RF-IDF-CONVITE-010), salvo na DEC-2766.
    public func signInAndAccept() async {
        guard await session.signIn() == .success else { return }
        autoAccept = true
        await refresh()
    }

    /// The session ended with the invite open, by the button or by itself: what was read for that person, such as the name
    /// of their family, leaves the screen, and the invite asks for the sign-in (DIV-2772).
    public func sessionEnded() async {
        guard await session.currentSession() == nil else { return }
        reading += 1
        ended += 1
        signedIn = false
        mustSwitch = false
        autoAccept = false
        actionError = nil
        switch state {
        case let .ready(preview, _), let .otherFamily(preview, _, _, _), let .linkInFamily(preview): state = .signedOut(preview)
        case .loading, .alreadyMember: await refresh()
        case .networkError, .unavailable, .signedOut: break
        }
    }

    public func signInWithOtherAccount() async {
        await session.signOut()
        await sessionEnded()
        // Also when the person gives up on the sign-in: nobody is signed in any more, and the invite asks for it (DIV-2772).
        _ = await session.signInWithAnotherAccount()
        await refresh()
    }

    public func accept() async {
        var registered = true
        if case let .ready(_, r) = state { registered = r }
        await enter { try await useCases.acceptInvite(token: token, accepting: registered ? nil : termsInForce) }
    }

    public func switchAndAccept() async {
        guard case .otherFamily = state else { return }
        await enter { try await useCases.switchFamilyAndAccept(token: token) }
    }

    private func enter(_ command: () async throws -> Void) async {
        let asked = ended
        let done: Void? = await act(command, handle: { asked != ended || handle($0) })
        if done != nil, asked == ended { await entered() }
    }

    /// What the device has is of the family before this one, the shopping list too (also when someone else took the person out).
    private func entered() async {
        await cache?.removeAll()
        await cache?.set(Data([termsPending ? 0 : 1]), forKey: FamilyDataEnvironment.inFamilyKey)
        accepted = true
    }

    private func handle(_ error: FamilyError) -> Bool {
        switch error.code {
        case "already-member-of-this-family": state = .alreadyMember
        case "invite-unavailable", "invite-already-used": state = .unavailable
        case "already-in-family":
            mustSwitch = true
            Task { await refresh() }
        case FamilyError.termsOutdated:
            // Another version came into force with the invite open: it is read again, and the person accepts once more.
            Task { await refresh() }
            return false
        default: return false
        }
        return true
    }
}
