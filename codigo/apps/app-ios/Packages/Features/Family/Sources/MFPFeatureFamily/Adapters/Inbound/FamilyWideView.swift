import MFPConfig
import MFPDesignSystem
import MFPNavigation
import SwiftUI

/// Adaptive Family tab (FamiliaAdaptativa, RF-IDF-FAMILIA-002, decision of 2026-12-11): screen stack on the phone and
/// on the foldable; from 840 pt of window (760 pt of content next to the 80 rail), list-detail. The same `path`
/// serves both: the last destination is the open member or "Adicionar membro".
struct FamilyRootView: View {
    let module: FamilyModule
    @Binding var path: [Route]
    var entries = 0
    let navigator: any Navigator
    let preferences: MemberPreferencesStore
    @State private var wide = false
    /// One About model for the hub and its screens while they are open (the license list is read once).
    @State private var about = AboutCache()
    final class AboutCache { var model: AboutModel? }

    private func aboutModel() -> AboutModel {
        if let model = about.model { return model }
        let model = module.aboutModel()
        about.model = model
        return model
    }

    /// The form in use, kept while it is open: turning the device goes from one layout to the other, and what was typed
    /// stays (RF-APP-NAV-002 C05).
    @State private var add = AddCache()
    final class AddCache { var model: AddMemberModel? }

    private func addModel() -> AddMemberModel {
        if let model = add.model { return model }
        let model = module.addModel()
        add.model = model
        return model
    }

    /// Content width from which the list-detail shows (840 pt of window minus the 80 rail).
    static let wideWidth: CGFloat = 760

    var body: some View {
        Group {
            if wide {
                FamilyWideView(list: module.listModel(), path: $path, makeMember: module.memberModel, makeAdd: addModel,
                               makeAbout: module.aboutModel, legal: module.legal, navigator: navigator,
                               makePreferences: { PreferencesView(model: module.preferencesModel(), preferences: preferences, navigator: navigator, onBack: $0) })
            } else {
                NavigationStack(path: $path) {
                    FamilyListView(model: module.listModel(), navigator: navigator)
                        .navigationDestination(for: Route.self) { route in
                            switch route {
                            case .familyMember(let id):
                                MemberView(model: module.memberModel(id), navigator: navigator).id(id)
                            case .familyAdd:
                                AddMemberView(model: addModel(), legal: module.legal) { id in path = [.familyMember(id: id)] }
                            case .familyAbout, .familyAboutFaq, .familyAboutLicenses, .familyAboutLicense:
                                aboutDestination(route, model: aboutModel(), navigator: navigator)
                            case .familyPreferences:
                                PreferencesView(model: module.preferencesModel(), preferences: preferences, navigator: navigator)
                            default:
                                EmptyView()
                            }
                        }
                }
                .id(entries)
            }
        }
        .onGeometryChange(for: Bool.self, of: { $0.size.width >= Self.wideWidth }) { wide = $0 }
        .onChange(of: path.contains(.familyAbout)) { _, open in if !open { about.model = nil } }
        .onChange(of: path.contains(.familyAdd)) { _, open in if !open { add.model = nil } }
    }
}

/// List-detail: large TopBar over the two panes, the 360 pt list on the left and the profile on the right (or "Escolha um
/// membro"), 24 pt between them; "Adicionar membro" in the ActionDock. While adding: the family on the left with "Novo membro"
/// selected and the form, with its own TopBar, on the right (Invite in expanded).
struct FamilyWideView: View {
    @State var list: FamilyListModel
    @Binding var path: [Route]
    let makeMember: (String) -> MemberModel
    let makeAdd: () -> AddMemberModel
    var makeAbout: (() -> AboutModel)? = nil
    let legal: LegalLinks
    let navigator: any Navigator
    /// Preferências in the detail pane, over the own profile (it shows from the profile's entry).
    var makePreferences: ((@escaping () -> Void) -> PreferencesView)? = nil
    /// Models already loaded (capture tests); in the app they are created on selection.
    var member: MemberModel? = nil
    var add: AddMemberModel? = nil
    var about: AboutModel? = nil
    /// "Nome da família" dialog open (capture tests can open it already open).
    @State var renaming = false
    /// Model of the open member and of the form in use (one at a time; the form starts over at each "Adicionar membro").
    @State private var cache = Models()
    final class Models { var member: MemberModel?; var add: AddMemberModel?; var about: AboutModel? }

    private var selected: String? {
        if case .familyMember(let id) = path.last { return id }
        // Preferências open over the own profile: the profile stays selected in the list.
        if path.last == .familyPreferences, path.count > 1, case .familyMember(let id) = path[path.count - 2] { return id }
        return nil
    }
    private var isPreferences: Bool { path.last == .familyPreferences }
    private var isAdding: Bool { path.last == .familyAdd }
    /// "Sobre o app" open on the right, with the item selected in the list (RF-IDF-SOBRE-001 C03).
    private var isAbout: Bool { path.first == .familyAbout }

    var body: some View {
        Group {
            if isAdding { addLayout } else { listDetail }
        }
        .background(MfpColor.bgApp)
        .dataStatus(list, hasData: list.state.value != nil)
        .modifier(ToastOverlay(flash: list.flash))
        .task { await list.load() }
        .onChange(of: list.noFamily) { _, none in if none { navigator.go(to: .familyCreate) } }
        // An action on the profile (role, name, invite) changes the list beside it.
        .onChange(of: selected.flatMap { _ in cache.member?.state }) { _, _ in Task { await list.refresh() } }
        .onChange(of: isAdding) { _, now in if !now { cache.add = nil } }
        .onChange(of: isAbout) { _, now in if !now { cache.about = nil } }
    }

    // MARK: List and profile

    private var listDetail: some View {
        HStack(alignment: .top, spacing: MfpSpace.s6) {
            ScrollView {
                VStack(alignment: .leading, spacing: MfpSpace.s3) {
                    if let viewer = list.state.value?.viewer { FamilyHelp(viewer: viewer) }
                    rows(newMember: false)
                }
                .padding(.top, MfpSpace.s2)
                .padding(.bottom, MfpSpace.s6)
            }
            .mfpScrollsToTopOnReselect()
            .frame(width: 360)
            .accessibilityLabel(T.familyListLabel)
            Group {
                if isPreferences, let makePreferences {
                    makePreferences { path.removeLast() }
                } else if isAbout, let model = aboutModel() {
                    NavigationStack(path: Binding(get: { Array(path.dropFirst()) }, set: { path = [.familyAbout] + $0 })) {
                        AboutView(model: model, pane: true)
                            .navigationDestination(for: Route.self) { aboutDestination($0, model: model, navigator: navigator) }
                    }
                } else if let id = selected {
                    MemberView(model: memberModel(id), navigator: navigator, pane: true) { path = [] }.id(id)
                } else {
                    MfpEmptyState(T.familyChooseMember, message: T.familyChooseMemberBodyWide, glyph: MfpGlyph.family)
                        .padding(.top, MfpSpace.s2)
                        .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .top)
                }
            }
            .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading)
        }
        .padding(.horizontal, MfpSpace.s6)
        .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .top)
        .safeAreaInset(edge: .bottom, spacing: 0) {
            if let viewer = list.state.value?.viewer, viewer.isGuardian {
                MfpActionDock {
                    Button { if list.requireOnline() { path = [.familyAdd] } } label: {
                        HStack(spacing: MfpSpace.s2) {
                            StrokeGlyph(MfpGlyph.add, lineWidth: 2.2).frame(width: 20, height: 20).accessibilityHidden(true)
                            Text(viewer.isAdmin ? T.familyAdd : T.familyAddDependent)
                        }
                    }
                    .buttonStyle(.mfp(.primary, large: true))
                }
            }
        }
        // "Renomear a família" pencil as in the column Family (FamiliaAdaptativa, `renomear` state, 2026-12-11).
        .mfpTopBar(T.familyTitle, overline: list.state.value?.family.name, large: true, back: false) {
            if list.state.value?.viewer.isAdmin == true {
                MfpIconButton(T.familyRename, glyph: MfpGlyph.edit) { if list.requireOnline() { renaming = true } }
                    .mfpUnavailable(!list.isOnline)
            }
        }
        .nameDialog(T.familyRenameTitle, isPresented: $renaming, initial: list.state.value?.family.name ?? "", help: T.familyRenameHelp) { name in
            await list.rename(name)
        }
    }

    // MARK: Add member

    private var addLayout: some View {
        HStack(spacing: 0) {
            ScrollView {
                VStack(alignment: .leading, spacing: 0) {
                    if let name = list.state.value?.family.name {
                        Text(name).font(MfpFont.label).foregroundStyle(MfpColor.textSecondary).padding(.vertical, MfpSpace.s2)
                    }
                    rows(newMember: true)
                }
                .padding(.vertical, MfpSpace.s2)
                .padding(.horizontal, MfpSpace.s4)
            }
            .frame(width: 360)
            .overlay(alignment: .trailing) { Rectangle().fill(MfpColor.borderDefault).frame(width: 1) }
            .accessibilityLabel(T.familyListLabel)
            NavigationStack {
                AddMemberView(model: addModel(), legal: legal, onDependentCreated: { id in path = [.familyMember(id: id)] }, onClose: { path = [] })
            }
        }
    }

    // MARK: Pieces

    /// Family rows (you first); the open member's is selected. While adding, "Novo membro" at the end.
    @ViewBuilder private func rows(newMember: Bool) -> some View {
        if let data = list.state.value {
            VStack(spacing: MfpSpace.s2) {
                ForEach(FamilyRules.visibleMembers(data.viewer, data.members)) { member in
                    let row = MfpListItem(member.memberId == data.viewer.memberId ? T.commonYou(member.displayName) : member.displayName,
                                          meta: memberMeta(member, viewer: data.viewer, invites: data.invites),
                                          selected: member.memberId == selected) {
                        MfpAvatar(member.displayName, tone: MfpAvatar.tone(for: member.memberId))
                    } trailing: { StatusBadge(member: member, viewer: data.viewer) }
                    if FamilyRules.canOpen(data.viewer, member) {
                        Button { path = [.familyMember(id: member.memberId)] } label: { row }.buttonStyle(.plain)
                            .accessibilityAddTraits(member.memberId == selected ? .isSelected : [])
                    } else {
                        row
                    }
                }
                if !newMember && data.viewer.isDependent {
                    // Preferências of the dependent with a linked account (r27, IDF-P-28), before "Sobre o app".
                    Button { path = [.familyPreferences] } label: { PreferencesEntry() }.buttonStyle(.plain)
                        .padding(.top, MfpSpace.s1)
                }
                if !newMember {
                    // 12 below the last member (FamiliaAdaptativa): the 8 of the stack plus 4.
                    Button { path = [.familyAbout] } label: { AboutEntry(selected: isAbout) }.buttonStyle(.plain)
                        .padding(.top, MfpSpace.s1)
                }
                if newMember {
                    MfpListItem(T.addNewMember, meta: T.addNewMemberMeta, selected: true) {
                        MfpAvatar(T.addNewMember, placeholder: true).symbol("+")
                    }
                    .accessibilityAddTraits(.isSelected)
                }
            }
        } else if case .failed = list.state {
            MfpEmptyState(T.familyLoadError, tone: .danger) { MfpButton(T.commonRetry, variant: .outline) { Task { await list.refresh() } } }
        } else {
            MfpFirstLoad { MfpSkeletonList(label: T.familyLoading) }.frame(maxWidth: .infinity)
        }
    }

    private func memberModel(_ id: String) -> MemberModel {
        if let m = cache.member, m.memberId == id { return m }
        let model = member?.memberId == id ? member! : makeMember(id)
        cache.member = model
        return model
    }

    private func aboutModel() -> AboutModel? {
        if let a = cache.about { return a }
        guard let model = about ?? makeAbout?() else { return nil }
        cache.about = model
        return model
    }

    private func addModel() -> AddMemberModel {
        if let a = cache.add { return a }
        let model = add ?? makeAdd()
        cache.add = model
        return model
    }
}
