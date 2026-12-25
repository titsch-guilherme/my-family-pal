import MFPDesignSystem
import SwiftUI

// "Padrões de treino" (RF-SAU-TREINO-019): the sheet of Preferências (the adult's own) and of the dependent's profile (the
// guardian). Prototypes Preferencias (treinos, treinosErro) and Dependente (padroesTreino) in
// 05-design/telas/3-aprovado/identidade-e-familia.

/// The defaults of one member: read, typed and saved.
@Observable @MainActor
final class TrainingDefaultsModel {
    let familyId: String
    let memberId: String
    /// The name in the text when they are a dependent's; nil for one's own.
    let dependentName: String?
    /// Nil until they are read.
    private(set) var saved: TrainingDefaults?
    private(set) var loadFailed = false
    private(set) var saving = false
    private(set) var saveFailed = false
    /// The limits show after "Salvar", and then follow what is typed.
    private(set) var checked = false
    /// Nil until something is typed: the values may still be on their way when the sheet opens.
    private var typed: TrainingDraft?
    private var reads = 0
    private let useCases: FamilyUseCases?

    init(useCases: FamilyUseCases?, familyId: String, memberId: String, dependentName: String? = nil) {
        self.useCases = useCases; self.familyId = familyId; self.memberId = memberId; self.dependentName = dependentName
    }

    var draft: TrainingDraft? { typed ?? saved.map { TrainingDraft($0) } }

    /// "3 × 12 · 3 × 60 s por tempo · descanso 1:30"; nil while the values are not read.
    var meta: String? {
        saved.map { T.preferencesTrainingMeta($0.sets, $0.reps, $0.durationSeconds, TrainingDraft.clock($0.restSeconds)) }
    }

    /// What is on screen stays when the read fails.
    func load() async {
        guard let useCases, !saving else { return }
        reads += 1
        let read = reads
        loadFailed = false
        do {
            let value = try await useCases.trainingDefaults(familyId, memberId: memberId)
            // A save that came meanwhile has newer values than this read.
            if read == reads { saved = value }
        } catch {
            if read == reads { loadFailed = saved == nil }
        }
    }

    /// The sheet opens with the saved values, whatever was typed before.
    func open() { typed = nil; checked = false; saveFailed = false }

    func type(_ field: TrainingField, _ text: String) {
        guard var next = draft, next[field] != text else { return }
        next[field] = text
        typed = next
    }

    func error(_ field: TrainingField) -> String? {
        guard checked, let draft, !draft.isValid(field) else { return nil }
        return switch field {
        case .sets: T.preferencesTrainingSetsInvalid
        case .reps: T.preferencesTrainingRepsInvalid
        case .duration: T.preferencesTrainingSecondsInvalid
        case .rest: T.preferencesTrainingRestInvalid
        }
    }

    /// True when saved, and the row shows the new values at once; when it fails nothing changes and what was typed stays.
    func save() async -> Bool {
        checked = true
        guard let useCases, !saving, let next = draft?.defaults else { return false }
        reads += 1
        saving = true; saveFailed = false
        defer { saving = false }
        do {
            try await useCases.setTrainingDefaults(familyId, memberId: memberId, next)
            saved = next
            loadFailed = false
            return true
        } catch {
            saveFailed = true
            return false
        }
    }

    /// Fixed values, for the capture tests; `typed` with `checked`: after "Salvar".
    static func fixed(_ saved: TrainingDefaults, typed: TrainingDraft? = nil, dependentName: String? = nil) -> TrainingDefaultsModel {
        let model = TrainingDefaultsModel(useCases: nil, familyId: "f-1", memberId: "m-1", dependentName: dependentName)
        model.saved = saved
        model.typed = typed
        model.checked = typed != nil
        return model
    }
}

struct TrainingDefaultsSheet: View {
    let model: TrainingDefaultsModel
    let onClose: () -> Void

    private func label(_ field: TrainingField) -> String {
        switch field {
        case .sets: T.preferencesTrainingSets
        case .reps: T.preferencesTrainingReps
        case .duration: T.preferencesTrainingSeconds
        case .rest: T.preferencesTrainingRest
        }
    }

    private func unit(_ field: TrainingField) -> String? {
        switch field {
        case .sets, .reps: nil
        case .duration: T.preferencesTrainingUnitSeconds
        case .rest: T.preferencesTrainingUnitMinutes
        }
    }

    private func save() { Task { if await model.save() { onClose() } } }

    private func field(_ field: TrainingField, _ draft: TrainingDraft) -> some View {
        MfpField(label(field), text: Binding(get: { model.draft?[field] ?? draft[field] }, set: { model.type(field, $0) }),
                 error: model.error(field),
                 // The number pad has no colon: the rest ("1:30") keeps the full keyboard.
                 kind: field == .rest ? .text : .integer, unit: unit(field), onSubmit: save)
            .frame(maxWidth: .infinity, alignment: .topLeading)
    }

    var body: some View {
        MfpContainedSheet(T.preferencesTraining, closeLabel: T.commonClose, busy: model.saving, onDismiss: onClose) {
            VStack(alignment: .leading, spacing: MfpSpace.s4) {
                // .mfp-sheet__body: 15/1.5.
                Text(model.dependentName.map { T.preferencesTrainingBodyDependent($0) } ?? T.preferencesTrainingBody)
                    .font(MfpFont.sans(15, .body)).foregroundStyle(MfpColor.textSecondary).mfpLineHeight(1.5, size: 15)
                if let draft = model.draft {
                    // mfp-field-row, two per line and 12 apart; an error under one does not move the other.
                    VStack(spacing: MfpSpace.s3) {
                        HStack(alignment: .top, spacing: MfpSpace.s3) { field(.sets, draft); field(.reps, draft) }
                        HStack(alignment: .top, spacing: MfpSpace.s3) { field(.duration, draft); field(.rest, draft) }
                    }
                    if model.saveFailed { MfpBanner(T.commonNetwork, tone: .danger) }
                    MfpButton(T.commonSave, busy: model.saving, action: save)
                } else if model.loadFailed {
                    // No other value stands in for the ones that could not be read.
                    MfpBanner(T.commonNetwork, tone: .danger)
                    MfpButton(T.commonRetry) { Task { await model.load() } }
                } else {
                    ProgressView(T.commonLoading).frame(maxWidth: .infinity)
                }
            }
            .padding(.horizontal, MfpSpace.s5)
            .padding(.top, MfpSpace.s2)  // the sheet adds its own 24 pt below the content
        }
    }
}
