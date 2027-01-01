import MFPDesignSystem
import MFPNavigation
import SwiftUI

private typealias Destination = MFPNavigation.Tab

/// Customize navigation (RF-APP-NAV-010, RN-APP-NAV-013): the member changes the destination order, with Home fixed
/// first, by dragging or with the up/down buttons (and VoiceOver actions); "Restaurar padrão" asks for confirmation.
/// The order only applies after "Salvar" (disabled without changes). Follows the approved NavegacaoPrincipal prototype
/// (`personalizar` state, r05): Home with "Sempre em primeiro", up, down and handle; "Na barra"/"Em Mais" only with "Mais".
struct CustomizeNavigationView: View {
    let router: AppRouter
    /// After "Salvar": the screen behind says "Ordem da navegação salva".
    let onSaved: () -> Void
    @State private var order: [Destination]
    @State private var confirmingRestore = false
    @State private var dragging: Destination?
    @State private var announcement: String?
    /// Home shortcuts (RF-INI-ATALHO-002): the ones shown today are the starting point (default included); saved only if
    /// the member changed them.
    @State private var picked: [String]
    private let shownShortcuts: [String]
    @Environment(\.dismiss) private var dismiss
    #if DEBUG
    let inspection = ViewInspection<Self>()
    #endif

    init(router: AppRouter, onSaved: @escaping () -> Void = {}) {
        self.router = router; self.onSaved = onSaved
        _order = State(initialValue: router.navigationOrder)
        let shown = router.homeShortcuts.map(\.id)
        shownShortcuts = shown
        _picked = State(initialValue: shown)
    }

    private var chosenShortcuts: [String]? { router.preferences.preferences.homeShortcuts?.value ?? nil }

    var body: some View {
        MfpScreen(spacing: MfpSpace.s3) {
            Text(AppText.navigationCustomizeBody).font(MfpFont.bodySm).foregroundStyle(MfpColor.textSecondary).mfpLineHeight(1.45, size: 14)
            let split = Destination.arrange(order)
            VStack(spacing: MfpSpace.s2) {
                ForEach(Array(order.enumerated()), id: \.element) { index, d in
                    row(d, index: index, inBar: split.bar.contains(d), showsPlace: !split.more.isEmpty)
                }
            }
            shortcuts
            MfpButton(AppText.navigationRestore, variant: .outline, fullWidth: false) { confirmingRestore = true }
                .disabled(order == router.defaultOrder && router.navigationOrder == router.defaultOrder && chosenShortcuts == nil)
        } dock: {
            MfpActionDock {
                MfpButton(AppText.commonSave, large: true) {
                    // An order chosen here goes as a list even when it is the default one: `nil` is only "Restaurar padrão".
                    if order != router.navigationOrder { router.saveNavigationOrder(order) }
                    if picked != shownShortcuts { router.saveHomeShortcuts(picked) }
                    dismiss()
                    onSaved()
                }
                .disabled(order == router.navigationOrder && picked == shownShortcuts)
            }
        }
        .safeAreaInset(edge: .top, spacing: 0) {
            MfpTopBar(AppText.navigationCustomize, backLabel: AppText.commonBack, onBack: { dismiss() })
        }
        .alert(AppText.navigationRestoreTitle, isPresented: $confirmingRestore) {
            Button(AppText.commonCancel, role: .cancel) {}
            Button(AppText.navigationRestoreConfirm) {
                order = router.defaultOrder
                router.saveNavigationOrder(nil)
                // "Restaurar padrão" also puts the shortcuts back to the default (RN-INI-ATALHO-003).
                if chosenShortcuts != nil { router.saveHomeShortcuts(nil) }
                picked = HomeShortcuts.resolve(nil, ordered: router.defaultOrder).map(\.id)
                announce(AppText.navigationRestore)
            }
        } message: {
            Text(AppText.navigationRestoreBody)
        }
        #if DEBUG
        .onReceive(inspection.notice) { inspection.visit(self, $0) }
        #endif
    }

    /// "Atalhos no Início" (RF-INI-ATALHO-002): each section of a destination with sections, the destination otherwise, at
    /// most four; the others are disabled while four are checked.
    @ViewBuilder private var shortcuts: some View {
        VStack(alignment: .leading, spacing: MfpSpace.s2) {
            Text(AppText.navigationHomeShortcutsTitle).font(MfpFont.title).foregroundStyle(MfpColor.textPrimary)
                .accessibilityAddTraits(.isHeader)
            Text(AppText.navigationHomeShortcutsLimit).font(MfpFont.bodySm).foregroundStyle(MfpColor.textSecondary).mfpLineHeight(1.45, size: 14)
            ForEach(HomeShortcuts.options(order)) { option in
                let checked = picked.contains(option.id)
                MfpCheckbox(option.section?.sectionLabel ?? option.destination.label,
                            isOn: Binding(get: { checked }, set: { _ in picked = HomeShortcuts.toggle(picked, option.id) }),
                            description: option.section == nil ? nil : option.destination.label)
                    .disabled(!checked && picked.count >= HomeShortcuts.max)
            }
        }
        .padding(.top, MfpSpace.s4)
    }

    @ViewBuilder private func row(_ d: Destination, index: Int, inBar: Bool, showsPlace: Bool) -> some View {
        let fixed = d == Destination.fixedFirst
        let meta: String? = fixed ? AppText.navigationFixed : (showsPlace ? (inBar ? AppText.navigationInBar : AppText.navigationInMore) : nil)
        let canUp = !fixed && index > 1
        let canDown = !fixed && index < order.count - 1
        MfpListItem(d.label, meta: meta, selected: dragging == d) {
            MfpListItemIcon(path: d.glyph, module: d.module)
        } trailing: {
            if !fixed {
                HStack(spacing: MfpSpace.s1) {
                    MfpIconButton(AppText.navigationMoveUp(d.label), glyph: MfpGlyph.arrowUp) { move(d, by: -1) }
                        .disabled(!canUp)
                    MfpIconButton(AppText.navigationMoveDown(d.label), glyph: MfpGlyph.arrowDown) { move(d, by: 1) }
                        .disabled(!canDown)
                    StrokeGlyph(MfpGlyph.dragHandle, lineWidth: 2.4)
                        .frame(width: 24, height: 24)
                        .foregroundStyle(MfpColor.textSecondary)
                        .frame(width: 44, height: 44)
                        .accessibilityHidden(true)
                }
            }
        }
        .accessibilityActions {
            if canUp { Button(AppText.navigationMoveUp(d.label)) { move(d, by: -1) } }
            if canDown { Button(AppText.navigationMoveDown(d.label)) { move(d, by: 1) } }
        }
        .modifier(DragToReorder(enabled: !fixed, item: d, dragging: $dragging) { source in place(source, at: d) })
    }

    private func move(_ d: Destination, by delta: Int) {
        let moved = Destination.move(order, d, by: delta)
        guard moved != order else { return }
        withAnimation(.snappy) { order = moved }
        if let i = order.firstIndex(of: d) { announce(AppText.navigationMoved(d.label, "\(i + 1)")) }
    }

    private func place(_ d: Destination, at target: Destination) {
        guard let from = order.firstIndex(of: d), let to = order.firstIndex(of: target) else { return }
        move(d, by: max(to, 1) - from)
    }

    /// Announces the new position to VoiceOver (polite region on the web, RF-APP-NAV-010).
    private func announce(_ text: String) {
        #if os(iOS)
        UIAccessibility.post(notification: .announcement, argument: text)
        #endif
    }
}

/// Dragging a row over another moves the dragged one to its position (Home does not leave the first place).
private struct DragToReorder: ViewModifier {
    let enabled: Bool
    let item: Destination
    @Binding var dragging: Destination?
    /// Recebe o destino arrastado e solto sobre esta linha.
    let onDrop: (Destination) -> Void

    @ViewBuilder func body(content: Content) -> some View {
        let target = content.dropDestination(for: String.self) { names, _ in
            defer { dragging = nil }
            guard let name = names.first, let source = Destination(rawValue: name), source != item else { return false }
            onDrop(source)
            return true
        }
        if enabled {
            target.draggable(item.rawValue) {
                Text(item.label).font(MfpFont.body).padding(MfpSpace.s2).onAppear { dragging = item }
            }
        } else {
            target
        }
    }
}
