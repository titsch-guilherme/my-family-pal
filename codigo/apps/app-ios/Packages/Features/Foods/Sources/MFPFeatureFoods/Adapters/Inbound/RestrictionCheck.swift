import MFPDesignSystem
import SwiftUI

// The restriction warning before logging (RN-ALI-DIARIO-012, DEC-2544): what conflicts with the member's allergens and
// diet, and one dialog for everything about to be logged. Prototypes AdicionarAlimento (`aviso`, `avisoVarios`) and
// Diario (`avisoPlanejado`); the web's `restriction-check.tsx`.

/// What of one item conflicts with the member's restrictions; without a conflict, `reasons` is empty.
public struct RestrictionConflict: Equatable, Sendable {
    public let name: String, allergens: [String]
    /// One line per allergen and one for the diet.
    public let reasons: [String]
    /// The title of the question with one item: a sentence for each reason, the last without the period (DIV-2587).
    var title: String { reasons.joined(separator: ". ") }

    public init(_ name: String, allergens: [String], notForDiets: [String], own: DietaryRestrictions, member: String) {
        self.name = name
        self.allergens = allergens.filter { own.excludedAllergens.contains($0) }
        // With the member's restriction, "atenção à intolerância à lactose" (DEC-740).
        var reasons = self.allergens.map { a in
            let allergen = Fmt.lower(Fmt.allergenName(a))
            return T.nutritionRestrictionWarning(allergen, restrictionOf(a, own.restrictions).map { Fmt.lower(Fmt.restrictionName($0)) } ?? allergen, member)
        }
        if let diet = own.diet, notForDiets.contains(diet) { reasons.append(DiaryFmt.warningText("diet:\(diet)", member: member)) }
        self.reasons = reasons
    }
}

/// The question before logging: the items in conflict, of the `total` about to be logged.
public struct RestrictionWarning: Equatable, Sendable {
    public let conflicts: [RestrictionConflict], total: Int
}

public struct ItemToLog: Equatable, Sendable {
    public let kind: ItemKind, id: String, name: String
    /// Only for an item logged from the menu's own copy, which outlives the recipe (RN-ALI-RECEITA-006): its ingredients
    /// say what it contains when the recipe is gone.
    public var menuCopy: [String]?
    public init(kind: ItemKind, id: String, name: String, menuCopy: [String]? = nil) { self.kind = kind; self.id = id; self.name = name; self.menuCopy = menuCopy }
}

extension FoodsUseCases {
    /// Reads the member's restrictions and the items; nil when nothing conflicts. A read that failed is not "no restriction"
    /// (RN-ALI-RESTRICAO-006): it throws, and nothing is to be logged.
    public func restrictionWarning(_ c: FoodsContext, member: String, memberName: String, items: [ItemToLog]) async throws -> RestrictionWarning? {
        let own = try await restrictions(c, member: member)
        // Without restrictions there is nothing to look for in the items.
        guard own.diet != nil || !own.excludedAllergens.isEmpty else { return nil }
        let conflicts = try await withThrowingTaskGroup(of: (Int, RestrictionConflict).self) { group in
            for (i, item) in items.enumerated() {
                group.addTask {
                    let marks = try await self.marks(c, item)
                    return (i, RestrictionConflict(item.name, allergens: marks.allergens, notForDiets: marks.notForDiets, own: own, member: memberName))
                }
            }
            var all: [(Int, RestrictionConflict)] = []
            for try await one in group { all.append(one) }
            return all.sorted { $0.0 < $1.0 }.map(\.1).filter { !$0.reasons.isEmpty }
        }
        return conflicts.isEmpty ? nil : RestrictionWarning(conflicts: conflicts, total: items.count)
    }

    private func marks(_ c: FoodsContext, _ item: ItemToLog) async throws -> (allergens: [String], notForDiets: [String]) {
        do {
            if item.kind == .food {
                let f = try await food(c, item.id)
                return (f.allergens, f.notForDiets)
            }
            let r = try await recipe(c, item.id)
            return (r.allergens, r.notForDiets)
        } catch {
            guard asFoodsError(error).code?.hasSuffix("-not-found") == true else { throw error }
            // The service refuses an item deleted meanwhile, and that is what the person reads.
            guard let parts = item.menuCopy else { return ([], []) }
            if parts.isEmpty { throw error }
            var allergens: [String] = [], diets: [String] = []
            for id in parts {
                let f = try await food(c, id)
                allergens += f.allergens.filter { !allergens.contains($0) }
                diets += f.notForDiets.filter { !diets.contains($0) }
            }
            return (allergens, diets)
        }
    }
}

/// One item to log keeps the warning of "Quanto?": the reasons as the title. Several get a list of the ones in conflict.
struct RestrictionDialog: View {
    let warning: RestrictionWarning
    let onCancel: () -> Void
    let onLog: () -> Void
    @State private var listHeight: CGFloat = 0
    @State private var window: CGFloat = 0

    var body: some View {
        let conflicts = warning.conflicts
        let only = warning.total == 1 ? conflicts.first : nil
        let title = only.map(\.title)
            ?? (conflicts.count == 1 ? T.addFoodRestrictionListTitleOne : T.addFoodRestrictionListTitle(String(conflicts.count)))
        MfpDialog(title, actions: [
            MfpDialogAction(T.commonCancel, action: onCancel),
            MfpDialogAction(T.nutritionLog, variant: .primary, action: onLog),
        ], onDismiss: onCancel) {
            if let only {
                // The approved question names the allergen: a conflict with the diet alone has only the title.
                if !only.allergens.isEmpty {
                    MfpDialogBody(T.addFoodRestrictionConfirm(only.name, Fmt.lower(Fmt.joinNames(only.allergens.map(Fmt.allergenName)))))
                }
            } else {
                // `.sx-warn`: as tall as its items up to 40% of the window, then it scrolls.
                ScrollView {
                    list(conflicts).onGeometryChange(for: CGFloat.self) { $0.size.height } action: { listHeight = $0 }
                }
                .scrollBounceBehavior(.basedOnSize)
                .frame(height: listHeight == 0 ? nil : min(listHeight, window == 0 ? listHeight : window * 0.4))
                MfpDialogBody(T.addFoodRestrictionListConfirm(String(warning.total)))
            }
        }
        .onGeometryChange(for: CGFloat.self) { $0.size.height } action: { window = $0 }
    }

    private func list(_ conflicts: [RestrictionConflict]) -> some View {
        VStack(alignment: .leading, spacing: MfpSpace.s3) {
            ForEach(Array(conflicts.enumerated()), id: \.offset) { _, c in
                VStack(alignment: .leading, spacing: 2) {
                    MfpParagraph(c.name, .sans(.bold), size: 15, lineHeight: 1.35, color: MfpColor.textPrimary)
                    ForEach(c.reasons, id: \.self) { MfpParagraph($0, size: 14, lineHeight: 1.4, color: MfpColor.textSecondary) }
                }
                .accessibilityElement(children: .combine)
            }
        }
        .frame(maxWidth: .infinity, alignment: .leading)
    }
}
