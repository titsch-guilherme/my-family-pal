import MFPDesignSystem
import SwiftUI

// "Ler código de barras" of the food list (RF-ALI-ALIMENTO-002, -008; prototype Alimentos): the same reader as
// "Adicionar alimento", without a meal. A food found opens its detail; a code not found offers the form with it.
// Port of the Android `FoodBarcodeScreen`.

/// What the reader needs from its model: Adicionar alimento and the food list's reader.
@MainActor
protocol BarcodeScanning: AnyObject {
    var busy: Bool { get }
    var error: ActionError? { get }
    func typeCode()
    func setCode(_ text: String)
    func closeScanner()
    func scanned(_ raw: String, format: BarcodeFormat) async
}

/// RF-ALI-ALIMENTO-002, -008 from the food list.
@Observable @MainActor
public final class FoodBarcodeModel: FoodsCommandModel, BarcodeScanning {
    public enum Outcome: Equatable, Sendable { case list, food(String) }

    public private(set) var context: Load<FoodsContext> = .loading
    public private(set) var scan: Scan = .camera
    /// Where to go once: back to the list ("Buscar por nome") or the food found.
    public var outcome: Outcome?
    /// Counts the steps opened and closed: an answer asked in an earlier one is late (DIV-2222).
    private var step = 0

    override init(useCases: FoodsUseCases, changes: FoodsChanges) { super.init(useCases: useCases, changes: changes) }

    public func load() async {
        if context.value != nil { return }
        context = .loading
        do { context = .ready(try await useCases.context()) } catch { context = .failed(asFoodsError(error)) }
    }

    public func openScanner() { step += 1; clearError(); scan = .camera }
    public func typeCode() { step += 1; clearError(); scan = .typing(text: "", tried: false) }
    /// "Buscar por nome" goes back to the list, where the search field is.
    public func closeScanner() { step += 1; clearError(); outcome = .list }

    public func setCode(_ text: String) {
        if case .typing(_, let tried) = scan { scan = .typing(text: text, tried: tried) } else { scan = .typing(text: text, tried: false) }
    }

    public func searchTyped() async {
        guard case .typing(let text, _) = scan else { return }
        guard let code = Barcodes.typed(text) else { scan = .typing(text: text, tried: true); return }
        await lookup(code)
    }

    public func scanned(_ raw: String, format: BarcodeFormat) async {
        guard scan == .camera, !busy, let code = Barcodes.scanned(raw, format: format) else { return }
        await lookup(code)
    }

    private func lookup(_ code: String) async {
        guard let c = context.value else { return }
        let asked = step
        var result: BarcodeLookup?
        // "Voltar" before the answer: the step it belongs to is gone, even if the same one was opened again.
        guard await run({ result = try await useCases.lookup(c, barcode: code) }, handled: { _ in step != asked }),
              step == asked, let r = result else { return }
        if let id = r.foodId { outcome = .food(id) } else { scan = .notFound(code: code, canCreate: r.canCreate) }
    }
}

struct FoodBarcodeView: View {
    let model: FoodBarcodeModel
    let snackbar: MfpSnackbarCenter
    let onBack: () -> Void
    /// Replaces the reader with the food found or the form with the code.
    let onReplace: (FoodsScreen) -> Void

    var body: some View {
        let scan = model.scan
        FoodsPage(title: { if case .typing = scan { T.addFoodTypeCode } else { T.addFoodScanTitle } }(), overline: T.navNutrition,
                  onBack: { if scan == .camera { onBack() } else { model.openScanner() } }, maxWidth: 720, snackbar: snackbar) {
            switch model.context {
            case .loading: FoodsLoading()
            case .failed: FoodsLoadError { Task { await model.load() } }
            case .ready: ScanContent(model: model, scan: scan, showError: true) { onReplace(.create(barcode: $0)) }
            }
        } dock: {
            if case .typing = scan {
                FoodsDock(title: T.addFoodSearch, busy: model.busy) { Task { await model.searchTyped() } }
            }
        }
        .task { await model.load() }
        .onChange(of: model.outcome) { _, outcome in
            guard let outcome else { return }
            model.outcome = nil
            switch outcome {
            case .list: onBack()
            case .food(let id): onReplace(.detail(id))
            }
        }
    }
}
