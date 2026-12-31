import MFPDesignSystem
import MFPNavigation
import SwiftUI

// The family's shopping list (prototype ListaDeCompras): what to buy, written or from the approved menus, and what was
// bought, folded at the end. Any member with an account changes it (RN-ALI-COMPRAS-013); offline it is read only.
// RF-ALI-COMPRAS-001 to -007, as the web's ShoppingPage and the Android ShoppingScreen.

struct ShoppingView: View {
    @Bindable var model: ShoppingModel
    let snackbar: MfpSnackbarCenter
    let onBack: () -> Void
    /// The list opens from any section (RF-ALI-COMPRAS-008), so the menu may not be the screen below.
    let onViewMenu: () -> Void
    /// False only in the captures, which have no key window to hold the focus: there the field would close at once.
    var leavesWithFocus = true
    @State private var drag = ListDrag()
    /// Goes back to false also when the system takes the gesture (a call), which tells no `onEnded`.
    @GestureState private var dragging = false
    @FocusState private var focus: ShoppingModel.Field?
    @Environment(\.scenePhase) private var scenePhase

    var body: some View {
        MenuPage(title: T.shoppingTitle, onBack: onBack, snackbar: snackbar, snackbarBottom: 24, onRefresh: { await model.refresh() }) {
            switch model.state {
            case .loading: MfpFirstLoad { ShoppingSkeleton() }
            case .failed:
                if model.isOnline { MenuLoadError { model.retry() } } else { MfpEmptyState(T.commonNetwork, tone: .danger) }
            case .ready(let s): content(s)
            }
        }
        .mfpSheet(item: model.movingItem) { moveSheet($0) }
        .onAppear {
            model.onNotice = notices(of: model, in: snackbar)
            model.open()
        }
        .onChange(of: dragging) { _, on in
            // After the release, which reads the new place: here only a drag that did not end puts the row back.
            if !on { Task { withAnimation(.easeOut(duration: 0.15)) { drag.cancel() } } }
        }
        .onChange(of: scenePhase) { _, phase in if phase == .active { model.open() } }
        // The field opens with the keyboard, and leaving it saves (RN-ALI-COMPRAS-002).
        .onChange(of: model.field) { _, field in focus = field }
        .onChange(of: focus) { left, now in if leavesWithFocus, let left, left != now { model.leave(left) } }
        .onDisappear { if leavesWithFocus, let field = model.field { model.leave(field) } }
    }

    @ViewBuilder private func content(_ s: ShoppingModel.State) -> some View {
        let online = model.isOnline
        if !online { MfpBanner(T.shoppingOffline(MFmt.dataTime(s.savedAt)), tone: .warning, glyph: MenuGlyph.warning) }
        if s.list.isEmpty, model.field == nil {
            MfpEmptyState(T.shoppingEmptyTitle, message: T.shoppingEmptyBody, glyph: MenuGlyph.cart, module: .alimentacao) {
                MfpButton(T.shoppingAdd) { model.startAdding() }.disabled(!online)
                MfpButton(T.shoppingViewMenu, variant: .outline, action: onViewMenu)
            }
        } else {
            VStack(alignment: .leading, spacing: 0) {
                toBuy(s.list.toBuy, online: online)
                if online, model.field != .new { addRow }
                if !s.list.checked.isEmpty { checked(s.list.checked, online: online) }
            }
            // A tap outside the field leaves it.
            .background { Color.clear.contentShape(.rect).onTapGesture { focus = nil } }
        }
    }

    private func toBuy(_ items: [ShoppingItem], online: Bool) -> some View {
        let rows = items.map { model.rowOf($0.itemId) }
        return VStack(spacing: 0) {
            ForEach(Array(zip(rows, items)), id: \.0) { row, item in
                let field = ShoppingModel.Field.item(row)
                ShoppingRow(item: item, lifted: drag.isLifted(row), editing: online && model.field == field, onCheck: { focus = nil; model.check(item.itemId, $0) },
                            onEdit: { model.startEditing(item) }) {
                    if online { grip(item, row: row, rows: rows) }
                } field: {
                    input(field, label: T.shoppingItem)
                    MfpIconButton(T.shoppingRemove, glyph: MenuGlyph.remove) { model.remove(item) }
                }
                .onGeometryChange(for: CGFloat.self) { $0.size.height } action: { drag.placed(row, height: $0) }
                .offset(y: drag.shift(row))
                .zIndex(drag.isLifted(row) ? 1 : 0)
            }
            if online, model.field == .new {
                HStack(spacing: 0) {
                    MfpCheckboxPlaceholder().frame(width: 36).padding(.leading, 32)
                    input(.new, label: T.shoppingNewItem, placeholder: T.shoppingNewItemPlaceholder).padding(.leading, 6)
                }
                .frame(minHeight: 52)
            }
        }
        .disabled(!online)
        .accessibilityElement(children: .contain)
        .accessibilityLabel(T.shoppingToBuy)
    }

    /// The grip hangs 12 pt out of the column, as in the prototype: 44 to touch in the 32 it takes of the row. A tap opens
    /// the move actions (C02), dragging it moves the row (C01).
    private func grip(_ item: ShoppingItem, row: String, rows: [String]) -> some View {
        Button { focus = nil; model.moving = row } label: {
            MfpStrokeIcon(MfpGlyph.dragHandle, size: 22)
                .foregroundStyle(drag.isLifted(row) ? MfpColor.actionPrimaryBg : MfpColor.textSecondary)
                .frame(width: 44, height: 44).contentShape(.rect)
        }
        .buttonStyle(.plain)
        .accessibilityLabel(T.shoppingMove(item.name))
        .highPriorityGesture(
            DragGesture(minimumDistance: 4, coordinateSpace: .global)
                .updating($dragging) { _, on, _ in on = true }
                .onChanged { g in withAnimation(.easeOut(duration: 0.15)) { drag.move(row, by: g.translation.height, rows: rows) } }
                .onEnded { _ in
                    guard let place = drag.end(), let itemId = model.itemId(ofRow: place.id) else { return }
                    model.move(itemId, before: place.before.flatMap(model.itemId(ofRow:)))
                }
        )
    }

    private func input(_ field: ShoppingModel.Field, label: String, placeholder: String = "") -> some View {
        TextField("", text: $model.text, prompt: Text(placeholder).foregroundStyle(MfpColor.textSecondary))
            .focused($focus, equals: field)
            #if os(iOS)
            .textInputAutocapitalization(.sentences)
            #endif
            .submitLabel(.done)
            .onSubmit {
                model.submit()
                focus = model.field  // the new item's field stays for the next one
            }
            .onChange(of: model.text) { _, text in if text.count > ShoppingList.maxText { model.text = String(text.prefix(ShoppingList.maxText)) } }
            .accessibilityLabel(label)
            .mfpInlineInput(focused: focus == field)
    }

    /// "Adicionar item": 38 from the edge, over the boxes.
    private var addRow: some View {
        Button { model.startAdding() } label: {
            HStack(spacing: MfpSpace.s3) {
                MfpStrokeIcon(MfpGlyph.add, size: 22)
                Text(T.shoppingAdd).font(MfpFont.sans(16, .body, .medium)).mfpLineHeight(1.4, size: 16)
            }
            .foregroundStyle(MfpColor.textLink)
            .padding(.leading, 38)
            .frame(maxWidth: .infinity, minHeight: 52, alignment: .leading)
            .contentShape(.rect)
        }
        .buttonStyle(.plain)
    }

    private func checked(_ items: [ShoppingItem], online: Bool) -> some View {
        MfpAccordionSection(MFmt.checkedCount(items.count), isExpanded: $model.showsChecked) {
            VStack(alignment: .leading, spacing: 0) {
                VStack(spacing: 0) {
                    ForEach(items, id: \.itemId) { item in ShoppingRow(item: item, onCheck: { focus = nil; model.check(item.itemId, $0) }) }
                }
                .accessibilityElement(children: .contain)
                .accessibilityLabel(T.shoppingChecked)
                MfpButton(T.shoppingClear, variant: .text, fullWidth: false) { focus = nil; model.clear() }
            }
            .disabled(!online)
        }
        .padding(.top, MfpSpace.s3)
    }

    private func moveSheet(_ m: ShoppingModel.Moving) -> some View {
        MfpContainedSheet(T.shoppingMove(m.item.name), closeLabel: T.commonClose, onDismiss: { model.moving = nil }) {
            VStack(spacing: MfpSpace.s2) {
                moveAction(MenuGlyph.up, T.shoppingMoveUp, disabled: m.isFirst) { model.moveUp() }
                moveAction(MenuGlyph.down, T.shoppingMoveDown, disabled: m.isLast) { model.moveDown() }
            }
            .padding(.horizontal, MfpSpace.s5)  // mfp-list straight in the sheet (prototype ListaDeCompras, `mover`)
            .padding(.top, MfpSpace.s2)
        }
    }

    /// `mfp-list-item` with a 22 pt icon: 64 pt, 16 pt corners, border, 14 at the sides.
    private func moveAction(_ glyph: String, _ title: String, disabled: Bool, action: @escaping () -> Void) -> some View {
        Button(action: action) {
            HStack(spacing: MfpSpace.s3) {
                MfpStrokeIcon(glyph, size: 22)
                Text(title).font(MfpFont.sans(16, .body, .bold)).frame(maxWidth: .infinity, alignment: .leading)
            }
            .foregroundStyle(disabled ? MfpColor.textDisabled : MfpColor.textPrimary)
            .padding(.horizontal, 15).padding(.vertical, 11)
            .frame(minHeight: 64)
            .background(MfpColor.bgSurface, in: .rect(cornerRadius: MfpRadius.lg))
            .overlay { RoundedRectangle(cornerRadius: MfpRadius.lg).strokeBorder(MfpColor.borderDefault) }
            .contentShape(.rect)
        }
        .buttonStyle(.plain)
        .disabled(disabled)
    }
}

/// The messages in the Snackbar, with "Desfazer" when there is something to bring back: it works after the screen closes.
@MainActor func notices(of model: ShoppingModel, in snackbar: MfpSnackbarCenter) -> (ShoppingNotice) -> Void {
    { [weak model] notice in
        let undo = notice.undo
        if undo.isEmpty {
            snackbar.show(MfpSnackbarMessage(shoppingNoticeText(notice), error: true))
        } else {
            snackbar.show(MfpSnackbarMessage(shoppingNoticeText(notice), actionLabel: T.nutritionUndo)) { [model] in model?.undo(undo) }
        }
    }
}

/// One line: the grip (only of what is to buy), the box and the text, or the field while it is edited.
struct ShoppingRow<Grip: View, Input: View>: View {
    let item: ShoppingItem
    var lifted = false
    var editing = false
    let onCheck: (Bool) -> Void
    var onEdit: (() -> Void)?
    @ViewBuilder let grip: Grip
    @ViewBuilder let field: Input
    @Environment(\.colorScheme) private var scheme
    @Environment(\.isEnabled) private var enabled

    private var bought: Bool { item.checkedAt != nil }

    var body: some View {
        HStack(spacing: 0) {
            // 44 to touch, 32 in the row.
            ZStack { grip }.frame(width: 44).padding(.leading, -12)
            MfpCheckboxMark(item.name, isOn: Binding(get: { bought }, set: { onCheck($0) })).frame(width: 36)
            if editing { HStack(spacing: 0) { field }.padding(.leading, 6) } else { label }
        }
        .frame(minHeight: 52)
        .background {
            if lifted {
                RoundedRectangle(cornerRadius: MfpRadius.md).fill(MfpColor.bgSurface)
                    .shadow(color: .black.opacity(scheme == .dark ? 0.5 : 0.16), radius: 9, y: 6)
                    .overlay { RoundedRectangle(cornerRadius: MfpRadius.md).strokeBorder(MfpColor.borderDefault) }
            }
        }
    }

    /// Without a connection it is only text, at full contrast: the list is read in the shop.
    @ViewBuilder private var label: some View {
        if let onEdit, enabled {
            Button(action: onEdit) { texts }.buttonStyle(.plain)
        } else {
            texts.accessibilityElement(children: .combine)
        }
    }

    private var texts: some View {
        HStack(alignment: .firstTextBaseline, spacing: MfpSpace.s3) {
            Text(item.name).font(MfpFont.body).strikethrough(bought).mfpLineHeight(1.4, size: 16)
                .foregroundStyle(bought ? MfpColor.textSecondary : MfpColor.textPrimary)
                .multilineTextAlignment(.leading)
                .frame(maxWidth: .infinity, alignment: .leading)
            if let amount = item.amount {
                Text(MFmt.shoppingAmount(amount)).font(MfpFont.sans(15, .body)).monospacedDigit()
                    .foregroundStyle(MfpColor.textSecondary).layoutPriority(1)
            }
        }
        .padding(.leading, 6).padding(.vertical, 11)
        .frame(minHeight: 44)
        .contentShape(.rect)
    }
}

extension ShoppingRow where Grip == EmptyView, Input == EmptyView {
    /// A bought item: only the box can be touched.
    init(item: ShoppingItem, onCheck: @escaping (Bool) -> Void) {
        self.init(item: item, onCheck: onCheck, grip: { EmptyView() }, field: { EmptyView() })
    }
}

/// First load of the list (prototype ListaDeCompras, `carregando`): six lines, the box and the text.
struct ShoppingSkeleton: View {
    static let widths: [CGFloat] = [0.46, 0.34, 0.58, 0.40, 0.52, 0.30]

    var body: some View {
        MfpSkeleton(label: T.shoppingLoading) {
            VStack(spacing: 0) {
                ForEach(Self.widths, id: \.self) { width in
                    HStack(spacing: 14) {
                        MfpSkeletonShapeView(.block, height: 24, radius: 7, width: 24)
                        MfpSkeletonShapeView(.text, fraction: width)
                    }
                    .padding(.leading, 38)
                    .frame(minHeight: 52)
                }
            }
        }
    }
}
