import MFPConfig
import MFPDesignSystem
import MFPNavigation
import SwiftUI

/// Aba Família adaptativa (FamiliaAdaptativa, RF-IDF-FAMILIA-002, decisão de 2026-12-11): pilha de telas no celular e
/// no foldable; a partir de 840 pt de janela (760 pt de conteúdo ao lado do rail de 80), lista-detalhe. A mesma `path`
/// serve aos dois: o último destino é o membro aberto ou "Adicionar membro".
struct FamilyRootView: View {
    let module: FamilyModule
    @Binding var path: [Route]
    let navigator: any Navigator
    @State private var wide = false

    /// Largura de conteúdo a partir da qual a lista-detalhe aparece (840 pt da janela menos o rail de 80).
    static let wideWidth: CGFloat = 760

    var body: some View {
        Group {
            if wide {
                FamilyWideView(list: module.listModel(), path: $path, makeMember: module.memberModel, makeAdd: module.addModel,
                               legal: module.legal, navigator: navigator)
            } else {
                NavigationStack(path: $path) {
                    FamilyListView(model: module.listModel(), navigator: navigator)
                        .navigationDestination(for: Route.self) { route in
                            switch route {
                            case .familyMember(let id):
                                MemberView(model: module.memberModel(id), navigator: navigator).id(id)
                            case .familyAdd:
                                AddMemberView(model: module.addModel(), legal: module.legal) { id in path = [.familyMember(id: id)] }
                            default:
                                EmptyView()
                            }
                        }
                }
            }
        }
        .onGeometryChange(for: Bool.self, of: { $0.size.width >= Self.wideWidth }) { wide = $0 }
    }
}

/// Lista-detalhe: TopBar grande sobre os dois painéis, a lista de 360 pt à esquerda e o perfil à direita (ou "Escolha um
/// membro"), 24 pt entre eles; "Adicionar membro" no ActionDock. Adicionando: a família à esquerda com "Novo membro"
/// selecionado e o formulário, com a própria TopBar, à direita (Convite em expanded).
struct FamilyWideView: View {
    @State var list: FamilyListModel
    @Binding var path: [Route]
    let makeMember: (String) -> MemberModel
    let makeAdd: () -> AddMemberModel
    let legal: LegalLinks
    let navigator: any Navigator
    /// Modelos já carregados (testes de captura); no app são criados ao escolher.
    var member: MemberModel? = nil
    var add: AddMemberModel? = nil
    /// Diálogo "Nome da família" aberto (testes de captura podem abrir já aberto).
    @State var renaming = false
    /// Modelo do membro aberto e do formulário em uso (um por vez; o formulário recomeça a cada "Adicionar membro").
    @State private var cache = Models()
    final class Models { var member: MemberModel?; var add: AddMemberModel? }

    private var selected: String? {
        if case .familyMember(let id) = path.last { return id }
        return nil
    }
    private var isAdding: Bool { path.last == .familyAdd }

    var body: some View {
        Group {
            if isAdding { addLayout } else { listDetail }
        }
        .background(MfpColor.bgApp)
        .dataStatus(list, hasData: list.state.value != nil)
        .modifier(ToastOverlay(flash: list.flash))
        .task { await list.load() }
        .onChange(of: list.noFamily) { _, none in if none { navigator.go(to: .familyCreate) } }
        // Uma ação no perfil (papel, nome, convite) muda a lista ao lado.
        .onChange(of: selected.flatMap { _ in cache.member?.state }) { _, _ in Task { await list.refresh() } }
        .onChange(of: isAdding) { _, now in if !now { cache.add = nil } }
    }

    // MARK: Lista e perfil

    private var listDetail: some View {
        HStack(alignment: .top, spacing: MfpSpace.s6) {
            ScrollView {
                VStack(alignment: .leading, spacing: MfpSpace.s3) {
                    if list.state.value?.viewer.isAdmin == true {
                        Text(T.familyAdminHelp).font(MfpFont.bodySm).foregroundStyle(MfpColor.textSecondary).mfpLineHeight(1.45, size: 14)
                    }
                    rows(newMember: false)
                }
                .padding(.top, MfpSpace.s2)
                .padding(.bottom, MfpSpace.s6)
            }
            .frame(width: 360)
            .accessibilityLabel(T.familyListLabel)
            Group {
                if let id = selected {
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
            if list.state.value?.viewer.isAdmin == true {
                MfpActionDock {
                    Button { if list.requireOnline() { path = [.familyAdd] } } label: {
                        HStack(spacing: MfpSpace.s2) {
                            StrokeGlyph(MfpGlyph.add, lineWidth: 2.2).frame(width: 20, height: 20).accessibilityHidden(true)
                            Text(T.familyAdd)
                        }
                    }
                    .buttonStyle(.mfp(.primary, large: true))
                }
            }
        }
        // Lápis "Renomear a família" como na Família em coluna (FamiliaAdaptativa, estado `renomear`, 2026-12-11).
        .mfpTopBar(T.familyTitle, overline: list.state.value?.family.name, large: true, back: false) {
            if list.state.value?.viewer.isAdmin == true {
                MfpIconButton(T.familyRename, glyph: MfpGlyph.edit) { if list.requireOnline() { renaming = true } }
                    .opacity(list.isOnline ? 1 : 0.4)
            }
        }
        .nameDialog(T.familyRenameTitle, isPresented: $renaming, initial: list.state.value?.family.name ?? "", help: T.familyRenameHelp) { name in
            await list.rename(name)
        }
    }

    // MARK: Adicionar membro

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

    // MARK: Peças

    /// Linhas da família (você primeiro); a do membro aberto fica selecionada. Adicionando, "Novo membro" no fim.
    @ViewBuilder private func rows(newMember: Bool) -> some View {
        if let data = list.state.value {
            VStack(spacing: MfpSpace.s2) {
                ForEach(data.members) { member in
                    let row = MfpListItem(member.memberId == data.viewer.memberId ? T.commonYou(member.displayName) : member.displayName,
                                          meta: memberMeta(member, viewer: data.viewer, invites: data.invites),
                                          selected: member.memberId == selected) {
                        MfpAvatar(member.displayName, tone: MfpAvatar.tone(for: member.memberId))
                    } trailing: { StatusBadge(member: member) }
                    if FamilyRules.canOpen(data.viewer, member) {
                        Button { path = [.familyMember(id: member.memberId)] } label: { row }.buttonStyle(.plain)
                            .accessibilityAddTraits(member.memberId == selected ? .isSelected : [])
                    } else {
                        row
                    }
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
            ProgressView(T.familyLoading).frame(maxWidth: .infinity)
        }
    }

    private func memberModel(_ id: String) -> MemberModel {
        if let m = cache.member, m.memberId == id { return m }
        let model = member?.memberId == id ? member! : makeMember(id)
        cache.member = model
        return model
    }

    private func addModel() -> AddMemberModel {
        if let a = cache.add { return a }
        let model = add ?? makeAdd()
        cache.add = model
        return model
    }
}
