import MFPDesignSystem
import SwiftUI

/// BibliotecaExercicios (RF-SAU-EXERCICIO-001, -003, RF-SAU-TREINO-014): busca, filtros por músculo e equipamento,
/// escolha de vários para o dia, troca e criação de exercício da família.
public struct LibraryView: View {
    @Bindable var model: LibraryModel
    let training: TrainingModel?
    let onBack: () -> Void
    let onOpen: (String) -> Void
    let onDone: () -> Void
    /// Na troca (r09): a escolha marcada no rádio; sem toque, a primeira sugestão. "Trocar" no dock confirma.
    @State private var swapChoice: String?
    @State private var snackbar = MfpSnackbarCenter()
    /// Where the reader goes when an active filter is taken off.
    @AccessibilityFocusState private var onFilters: Bool
    @Environment(\.horizontalSizeClass) private var sizeClass

    public init(model: LibraryModel, training: TrainingModel?, onBack: @escaping () -> Void, onOpen: @escaping (String) -> Void,
                onDone: @escaping () -> Void, swapChoice: String? = nil) {
        self.model = model; self.training = training; self.onBack = onBack; self.onOpen = onOpen; self.onDone = onDone
        _swapChoice = State(initialValue: swapChoice)
    }

    private var swapping: (position: Int, itemId: String, exerciseId: String)? {
        if case .swap(let p, let i, let e, _) = model.purpose { (p, i, e) } else { nil }
    }

    private var swapItem: WorkoutItem? {
        guard let s = swapping else { return nil }
        return training?.data?.day(at: s.position)?.workout?.items.first { $0.id == s.itemId }
    }

    private var overline: String {
        if let item = swapItem, let s = swapping, let w = training?.data?.day(at: s.position)?.workout {
            return T.healthJoinDot(item.exercise.name(Fmt.language), w.name)
        }
        if case .newWorkout(let draft) = model.purpose { return draft.name }
        return T.healthOverlineWorkouts
    }

    private var title: String {
        model.creating ? T.exercisesCreateTitle : swapping != nil ? T.exercisesSwapTitle : T.exercisesTitle
    }

    public var body: some View {
        VStack(spacing: 0) {
            MfpTopBar(title, overline: overline, large: true, backLabel: T.commonBack,
                      onBack: { if model.creating { model.creating = false } else { onBack() } })
                .healthPageTop(sizeClass)
            ScrollView {
                VStack(alignment: .leading, spacing: MfpSpace.s4) {
                    if model.creating { createForm } else { list }
                }
                .frame(maxWidth: HealthPage.content, alignment: .leading)
                .padding(.horizontal, HealthPage.margin(sizeClass))
                .padding(.top, MfpSpace.s2)
                .padding(.bottom, 96)
                .frame(maxWidth: .infinity)
            }
            .mfpScrollsWithKeyboard()
            .safeAreaInset(edge: .bottom, spacing: 0) { dock }
        }
        .background(MfpColor.bgApp)
        .overlay(alignment: .bottom) { Color.clear.mfpSnackbar(snackbar).padding(.bottom, 88).allowsHitTesting(snackbar.current != nil) }
        .mfpSheet(isPresented: model.filtersOpen) { filtersSheet }
        .task { await model.refresh() }
    }

    // MARK: Lista

    @ViewBuilder private var list: some View {
        MfpSearchField(T.exercisesSearchLabel, text: $model.query, placeholder: T.exercisesSearchPlaceholder)
            .onChange(of: model.query) { Task { await model.refresh() } }
        tools
        if let item = swapItem, model.query.isEmpty {
            overlineText(T.exercisesSameMuscles(Fmt.list(item.exercise.primary.map { MuscleNames.name($0).lowercased(with: Fmt.locale) })))
        } else if model.regions.isEmpty && model.equipment.isEmpty && !model.recent.isEmpty && !rows.isEmpty {
            overlineText(T.exercisesRecent)
        }
        if model.nothingFound {
            HealthEmptyState(T.exercisesEmptyTitle, message: model.query.isEmpty ? nil : T.exercisesEmptyBody(model.query), glyph: HealthGlyph.search) {
                MfpButton(T.exercisesCreateFamily) { create() }
            }
        } else {
            // Only the rows on screen are built: the library has over a thousand exercises.
            LazyVStack(spacing: 0) {
                ForEach(Array(rows.enumerated()), id: \.element.id) { i, e in row(e, divided: i < rows.count - 1) }
            }
            .mfpDividedList()
            .accessibilityElement(children: .contain)
            .accessibilityLabel(T.exercisesTitle)
        }
    }

    private func create() { model.draft = .init(name: model.query); model.creating = true }

    // MARK: Filtros

    private func name(_ e: Equipment) -> String { e == .dumbbellPair ? T.exercisesFilterDumbbells : MuscleNames.name(e) }

    /// .bl-tools: "Filtros" with how many are active, the shortcut that creates a family exercise (RF-SAU-EXERCICIO-003 C04)
    /// with its hint and, below, only the filters chosen, each one a chip that takes it off (RF-SAU-EXERCICIO-001 C07).
    @ViewBuilder private var tools: some View {
        let count = model.activeFilters
        // The empty search has its own button, and a swap only chooses among the exercises that exist.
        let offersCreate = swapping == nil && !rows.isEmpty
        VStack(alignment: .leading, spacing: MfpSpace.s1) {
            ChipFlow(spacing: MfpSpace.s2) {
                MfpButton(T.exercisesFilters, variant: .outline, size: .small, glyph: HealthGlyph.filters, fullWidth: false,
                          count: count == 0 ? nil : ("\(count)", .saude)) { model.filtersOpen = true }
                    .accessibilityLabel(count == 0 ? T.exercisesFilters : count == 1 ? T.exercisesFiltersActiveOne(count) : T.exercisesFiltersActive(count))
                    .accessibilityFocused($onFilters)
                if offersCreate {
                    MfpButton(T.exercisesCreateFamily, variant: .text, size: .small, glyph: HealthGlyph.plus, fullWidth: false) { create() }
                }
            }
            if offersCreate {
                Text(T.exercisesCreateHint).font(MfpFont.sans(13, .footnote)).foregroundStyle(MfpColor.textSecondary)
                    .mfpLineHeight(1.4, size: 13).fixedSize(horizontal: false, vertical: true)
            }
        }
        if count > 0 {
            chips(label: T.exercisesActiveFilters) {
                ForEach(MuscleRegion.allCases.filter(model.regions.contains), id: \.self) { r in
                    MfpRemovableChip(Fmt.region(r), removeLabel: T.exercisesRemoveFilter(Fmt.region(r))) {
                        onFilters = true
                        Task { await model.toggle(region: r) }
                    }
                }
                ForEach(Equipment.libraryFilters.filter(model.equipment.contains), id: \.self) { e in
                    MfpRemovableChip(name(e), removeLabel: T.exercisesRemoveFilter(name(e))) {
                        onFilters = true
                        Task { await model.toggle(equipment: e) }
                    }
                }
            }
        }
    }

    /// BibliotecaExercicios · filtros: the muscle groups and the equipment, applied as they are touched.
    private var filtersSheet: some View {
        MfpContainedSheet(T.exercisesFilters, closeLabel: T.commonClose, unsaved: false, onDismiss: { model.filtersOpen = false }) {
            VStack(alignment: .leading, spacing: MfpSpace.s4) {
                filterGroup(T.exercisesFilterMuscle, label: T.exercisesFilterMuscleLabel) {
                    MfpChip(T.exercisesFilterAll, selected: model.regions.isEmpty) { Task { await model.toggle(region: nil) } }
                    ForEach(MuscleRegion.libraryFilters, id: \.self) { r in
                        MfpChip(Fmt.region(r), selected: model.regions.contains(r)) { Task { await model.toggle(region: r) } }
                    }
                }
                filterGroup(T.exercisesEquipment, label: T.exercisesFilterEquipmentLabel) {
                    ForEach(Equipment.libraryFilters, id: \.self) { e in
                        MfpChip(name(e), selected: model.equipment.contains(e)) { Task { await model.toggle(equipment: e) } }
                    }
                }
            }
            .padding(.top, MfpSpace.s2)
            .padding(.horizontal, MfpSpace.s5)
        } actions: {
            HStack(spacing: MfpSpace.s2) {
                MfpButton(rows.count == 1 ? T.exercisesShowCountOne(rows.count) : T.exercisesShowCount(rows.count), large: true) { model.filtersOpen = false }
                MfpButton(T.exercisesClearFilters, variant: .text, fullWidth: false) { Task { await model.clearFilters() } }
            }
            .padding(.top, MfpSpace.s4)
            .padding(.horizontal, MfpSpace.s5)
            .padding(.bottom, MfpSpace.s2)
        }
    }

    private func filterGroup<Chips: View>(_ title: String, label: String, @ViewBuilder chips: () -> Chips) -> some View {
        VStack(alignment: .leading, spacing: MfpSpace.s2) {
            Text(title).font(MfpFont.label).foregroundStyle(MfpColor.textPrimary)
            ChipFlow(spacing: MfpSpace.s2) { chips() }.padding(.bottom, 2)
                // The 1.5 border makes each chip up to 1 pt wider than in the prototype: four of them would not fit in a row.
                .padding(.trailing, -MfpSpace.s1)
                .accessibilityElement(children: .contain)
                .accessibilityLabel(label)
        }
    }

    /// Escolhidos ficam no topo enquanto a busca muda (RN-SAU-EXERCICIO-001); sem busca, os recentes vêm primeiro.
    private var rows: [Exercise] {
        model.picked + model.results.filter { !model.selected.contains($0.id) }
    }

    @ViewBuilder
    private func chips<Content: View>(label: String, @ViewBuilder content: () -> Content) -> some View {
        // .bl-chips: rolam na horizontal no celular e quebram linha a partir de 600 pt (padding-bottom 2).
        Group {
            if sizeClass == .regular {
                ChipFlow(spacing: MfpSpace.s2) { content() }.padding(.bottom, 2)
            } else {
                ScrollView(.horizontal, showsIndicators: false) {
                    HStack(spacing: MfpSpace.s2) { content() }.padding(.bottom, 2)
                }
                // Recorta na margem do conteúdo, como .bl-chips (overflow-x: auto) no protótipo.
            }
        }
        .accessibilityElement(children: .contain)
        .accessibilityLabel(label)
    }

    private func overlineText(_ text: String) -> some View {
        Text(text.uppercased()).font(MfpFont.sans(12, .caption, .bold)).tracking(0.96).foregroundStyle(MfpColor.textSecondary)
    }

    static func art(_ e: Exercise, size: CGFloat = 48, icon: CGFloat = 26, radius: CGFloat = MfpRadius.md,
                    fg: Color = MfpColor.textSecondary, bg: Color = MfpColor.bgSubtle, lineWidth: CGFloat = 2) -> some View {
        let glyph = switch e.equipment {
        // O cabo usa o ícone de máquina, como o protótipo (r11) e a web.
        case .machine, .cable: HealthGlyph.machine
        // "Outro" e o elástico usam a pessoa, como o protótipo (r11: "Subida no caixote com mochila").
        case .bodyweight, .band, .other: HealthGlyph.person
        case .barbell: HealthGlyph.barbell
        default: HealthGlyph.dumbbell
        }
        return MfpStrokeIcon(glyph, size: icon, lineWidth: lineWidth)
            .foregroundStyle(fg)
            .frame(width: size, height: size)
            .background(bg, in: .rect(cornerRadius: radius))
    }

    /// `secondaryLimit`: quantos auxiliares aparecem (as folhas da sessão mostram até dois).
    /// `perSide`: na biblioteca, o exercício base unilateral termina com "por lado" (RN-SAU-EXERCICIO-002).
    static func meta(_ e: Exercise, secondaryLimit: Int = .max, perSide: Bool = false) -> String {
        // Como no protótipo (r09): principais ", " · auxiliares ", " · equipamento ("Costas, peito · tríceps · halteres em par").
        let lower = { (g: MuscleGroup) in MuscleNames.name(g).lowercased(with: Fmt.locale) }
        var parts: [String] = []
        if let first = e.primary.first {
            parts.append(([MuscleNames.name(first)] + e.primary.dropFirst().map(lower)).joined(separator: ", "))
        }
        if !e.secondary.isEmpty { parts.append(e.secondary.prefix(secondaryLimit).map(lower).joined(separator: ", ")) }
        parts.append(MuscleNames.name(e.equipment).lowercased(with: Fmt.locale))
        if perSide, e.origin == .base, BaseExerciseCatalog.perSide.contains(e.id) { parts.append(T.healthPerSide) }
        return parts.joined(separator: " · ")
    }

    private func row(_ e: Exercise, divided: Bool) -> some View {
        let on = model.selected.contains(e.id)
        return HStack(spacing: MfpSpace.s3) {
            Button {
                if swapping != nil { swapChoice = e.id } else { onOpen(e.id) }
            } label: {
                HStack(spacing: MfpSpace.s3) {
                    Self.art(e)
                    VStack(alignment: .leading, spacing: 2) {
                        Text(e.name(Fmt.language)).font(MfpFont.sans(16, .body, .bold)).foregroundStyle(MfpColor.textPrimary)
                            .lineLimit(1).truncationMode(.tail)
                            .mfpLineHeight(1.3, size: 16)
                        Text(Self.meta(e, perSide: true)).font(MfpFont.sans(13, .footnote)).foregroundStyle(MfpColor.textSecondary)
                            .fixedSize(horizontal: false, vertical: true)  // .mfp-list-item__meta quebra sem limite
                            .mfpLineHeight(1.4, size: 13)
                    }
                    .frame(maxWidth: .infinity, alignment: .leading)
                }
                .contentShape(.rect)
            }
            .buttonStyle(.plain)
            // .mfp-list-item__trailing com gap de 10 e o controle em .bl-check (44 de largura, a caixa no centro).
            HStack(spacing: 10) {
                if e.isFamily { MfpBadge(T.exercisesFamilyBadge, module: .saude) }
                if swapping != nil {
                    let chosen = currentSwapChoice == e.id
                    Button { swapChoice = e.id } label: { radio(chosen) }
                        .buttonStyle(.plain)
                        .frame(width: 44, height: 44).contentShape(.rect)  // .bl-check: 44 × 44, a caixa no centro
                        .accessibilityLabel(e.name(Fmt.language))
                        .accessibilityAddTraits(chosen ? .isSelected : [])
                } else {
                    Button { model.toggle(e) } label: { checkbox(on) }
                        .buttonStyle(.plain)
                        .frame(width: 44, height: 44).contentShape(.rect)
                        .accessibilityLabel(T.exercisesSelect(e.name(Fmt.language)))
                        .accessibilityAddTraits(on ? .isSelected : [])
                }
            }
        }
        .padding(.vertical, 10).padding(.horizontal, 14)
        .frame(minHeight: 64)
        .overlay(alignment: .bottom) { if divided { Rectangle().fill(MfpColor.borderDefault).frame(height: 1) } }
    }

    private var currentSwapChoice: String? { swapChoice ?? rows.first?.id }

    /// Rádio de 22 pt: anel de 1,5 em `border-control`; marcado, anel na cor da ação com o miolo de 10.
    private func radio(_ on: Bool) -> some View {
        Circle().strokeBorder(on ? MfpColor.actionPrimaryBg : MfpColor.borderControl, lineWidth: 1.5)
            .background(Circle().fill(MfpColor.bgSurface))
            .overlay { if on { Circle().fill(MfpColor.actionPrimaryBg).frame(width: 10, height: 10) } }
            .frame(width: 22, height: 22)
    }

    private func checkbox(_ on: Bool) -> some View {
        RoundedRectangle(cornerRadius: 4)
            .fill(on ? MfpColor.actionPrimaryBg : MfpColor.bgSurface)
            .overlay { RoundedRectangle(cornerRadius: 4).strokeBorder(on ? MfpColor.actionPrimaryBg : MfpColor.borderControl, lineWidth: 1.5) }
            .overlay { if on { MfpStrokeIcon(HealthGlyph.check, size: 16, lineWidth: 3).foregroundStyle(MfpColor.actionPrimaryFg) } }
            .frame(width: 22, height: 22)
    }

    // MARK: Criar

    private var createForm: some View {
        VStack(alignment: .leading, spacing: MfpSpace.s4) {
            MfpField(T.commonName, text: $model.draft.name, error: model.draft.nameError)
            VStack(alignment: .leading, spacing: MfpSpace.s2) {
                Text(T.exercisesPrimaryMuscle).font(MfpFont.label).foregroundStyle(MfpColor.textPrimary)
                // .bl-chips: rolam na horizontal no celular e quebram linha a partir de 600 pt.
                if sizeClass == .regular {
                    ChipFlow(spacing: MfpSpace.s2) { muscleChips }.padding(.bottom, 2)
                } else {
                    ScrollView(.horizontal, showsIndicators: false) {
                        HStack(spacing: MfpSpace.s2) { muscleChips }.padding(.bottom, 2)
                    }
                    .scrollClipDisabled(false)
                }
            }
            selectField(T.exercisesEquipment, value: MuscleNames.name(model.draft.equipment)) {
                ForEach([Equipment.other, .dumbbellPair, .dumbbellSingle, .barbell, .machine, .bodyweight, .cable, .kettlebell, .band], id: \.self) { e in
                    Button(MuscleNames.name(e)) { model.draft.equipment = e }
                }
            }
            // "Como registrar" é um campo de escolha, como o Equipamento (r11).
            selectField(T.exercisesHowToLog, value: model.draft.log?.name ?? "", help: model.draft.log?.hint, error: model.draft.logError) {
                ForEach(LogChoice.allCases, id: \.self) { c in
                    Button(c.name) { model.draft.log = c }
                }
            }
            MfpParagraph(T.exercisesCreateHelp, size: 14, style: .subheadline, lineHeight: 1.45, color: MfpColor.textSecondary)
        }
        // `mfp-screen__body--form`: até 560 pt, centralizado.
        .frame(maxWidth: 560, alignment: .leading)
        .frame(maxWidth: .infinity)
    }

    @ViewBuilder private var muscleChips: some View {
        ForEach(model.draft.allMuscles ? MuscleGroup.allCases.filter { $0 != .fullBody } : [.glutes, .quadriceps, .hamstrings, .calves], id: \.self) { g in
            let on = model.draft.primary.contains(g)
            MfpChip(MuscleNames.name(g), selected: on) {
                if on { model.draft.primary.removeAll { $0 == g } } else if model.draft.primary.count < 3 { model.draft.primary.append(g) }
            } leading: { EmptyView().frame(width: 0) }
        }
        if !model.draft.allMuscles { MfpChip(T.exercisesMoreMuscles) { model.draft.allMuscles = true } }
    }

    /// Campo de escolha (`select.mfp-field__input`): rótulo em cima e o valor no campo; o menu lista as opções.
    private func selectField<Options: View>(_ label: String, value: String, help: String? = nil, error: String? = nil,
                                            @ViewBuilder options: () -> Options) -> some View {
        VStack(alignment: .leading, spacing: 6) {
            Text(label).font(MfpFont.label).foregroundStyle(MfpColor.textPrimary)
            Menu { options() } label: {
                HStack {
                    Text(value).font(MfpFont.body).foregroundStyle(MfpColor.textPrimary)
                    Spacer()
                }
                .padding(.horizontal, 14)
                .frame(minHeight: 48)
                .background(MfpColor.bgSurface, in: .rect(cornerRadius: MfpRadius.md))
                .overlay(RoundedRectangle(cornerRadius: MfpRadius.md).strokeBorder(error == nil ? MfpColor.borderControl : MfpColor.dangerFg, lineWidth: 1))
            }
            .accessibilityLabel(label)
            .accessibilityValue(value)
            .accessibilityHint(error ?? help ?? "")
            if let error { MfpFieldMessage(error, error: true) } else if let help { MfpFieldMessage(help) }
        }
    }

    // MARK: Dock

    /// Adiciona os escolhidos e sai; quando falha, nada entrou no treino e a escolha fica para tentar de novo.
    private func adding(_ add: @escaping (TrainingModel) async -> Bool) {
        guard let training else { return }
        Task { if await add(training) { onDone() } else { snackbar.show(MfpSnackbarMessage(T.commonNetwork, error: true)) } }
    }

    private func save() {
        Task { if await model.saveDraft() == .failed { snackbar.show(MfpSnackbarMessage(T.commonNetwork, error: true)) } }
    }

    @ViewBuilder private var dock: some View {
        if model.creating {
            MfpActionDock {
                MfpButton(T.exercisesSaveAndAdd, large: true) { save() }
            }
        } else if case .addToDay(let position) = model.purpose, !model.selected.isEmpty {
            MfpActionDock {
                MfpButton(T.exercisesAddCountToDay(model.selected.count, T.workoutsDayN(position + 1)), large: true) {
                    adding { await model.addSelected(to: $0) }
                }
            }
        } else if let s = swapping, let training, let id = currentSwapChoice, let e = rows.first(where: { $0.id == id }) {
            MfpActionDock {
                MfpButton(T.workoutsSwap, large: true) { Task { await training.swap(itemId: s.itemId, to: e); onDone() } }
            }
        } else if case .newWorkout = model.purpose, !model.selected.isEmpty {
            MfpActionDock {
                VStack(alignment: .leading, spacing: MfpSpace.s2) {
                    if let failure = model.createFailure {
                        MfpFieldMessage(failure == .placeRefused ? T.workoutsPlaceRefused : T.workoutsSaveFailed, error: true)
                    }
                    MfpButton(T.exercisesAddCount(model.selected.count), busy: model.savingWorkout, large: true) {
                        Task { if let training, await model.createWorkout(in: training) { onDone() } }
                    }
                }
            }
        } else if case .addToSession = model.purpose, !model.selected.isEmpty {
            MfpActionDock { MfpButton(T.exercisesAddCount(model.selected.count), large: true) { onDone() } }
        }
    }
}

/// Itens que quebram linha (chips do formulário).
struct ChipFlow: Layout {
    var spacing: CGFloat
    func sizeThatFits(proposal: ProposedViewSize, subviews: Subviews, cache: inout ()) -> CGSize {
        let width = proposal.width ?? .infinity
        var x: CGFloat = 0, y: CGFloat = 0, line: CGFloat = 0, maxX: CGFloat = 0
        for s in subviews {
            let size = s.sizeThatFits(.unspecified)
            if x > 0 && x + size.width > width { x = 0; y += line + spacing; line = 0 }
            x += size.width + spacing; line = max(line, size.height); maxX = max(maxX, x - spacing)
        }
        return CGSize(width: proposal.width ?? maxX, height: y + line)
    }
    func placeSubviews(in bounds: CGRect, proposal: ProposedViewSize, subviews: Subviews, cache: inout ()) {
        var x = bounds.minX, y = bounds.minY, line: CGFloat = 0
        for s in subviews {
            let size = s.sizeThatFits(.unspecified)
            if x > bounds.minX && x + size.width > bounds.maxX { x = bounds.minX; y += line + spacing; line = 0 }
            s.place(at: CGPoint(x: x, y: y), proposal: ProposedViewSize(size))
            x += size.width + spacing; line = max(line, size.height)
        }
    }
}
