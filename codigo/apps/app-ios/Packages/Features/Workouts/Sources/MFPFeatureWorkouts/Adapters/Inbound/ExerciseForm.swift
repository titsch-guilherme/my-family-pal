import MFPDesignSystem
import SwiftUI

/// What the form of a family exercise holds, new (RF-SAU-EXERCICIO-003), changed or copied from another one
/// (RF-SAU-EXERCICIO-004): up to 3 main muscles. A new one comes with nothing chosen, as on the web: what the prototype
/// shows filled in is its example.
struct ExerciseDraft {
    static let primaryMax = 3, secondaryMax = 5
    static let firstMuscles: [MuscleGroup] = [.glutes, .quadriceps, .hamstrings, .calves]

    var name = ""
    var primary: [MuscleGroup] = []
    var equipment: Equipment = .other
    var log: LogChoice?
    /// "Mais…" was tapped: every muscle instead of the first four.
    var allMuscles = false
    /// The button was tapped with something missing: the fields say what (C02).
    var checked = false
    /// The main muscles the exercise already had, offered before the first four: on the phone the row scrolls, and
    /// what is chosen has to be in sight.
    private(set) var had: [MuscleGroup] = []
    private var secondary: [MuscleGroup] = []

    init(name: String = "", primary: [MuscleGroup] = [], equipment: Equipment = .other, log: LogChoice? = nil) {
        self.name = name; self.primary = primary; self.equipment = equipment; self.log = log
    }

    /// The form opened with an exercise: the main muscles that do not fit in three become secondary.
    init(_ e: Exercise, language: AppLanguage) {
        self.init(name: e.name(language), primary: Array(e.primary.prefix(Self.primaryMax)), equipment: e.equipment, log: LogChoice(e))
        had = primary
        secondary = e.primary.dropFirst(Self.primaryMax) + e.secondary
    }

    var nameError: String? { checked && !(1...ExerciseRules.nameMax).contains(trimmed.count) ? T.exercisesNameInvalid : nil }
    var logError: String? { checked && log == nil ? T.exercisesLogTypeRequired : nil }
    private var trimmed: String { name.trimmingCharacters(in: .whitespacesAndNewlines) }

    var offered: [MuscleGroup] {
        allMuscles ? MuscleGroup.allCases.filter { $0 != .fullBody || had.contains($0) }
            : had.filter { !Self.firstMuscles.contains($0) } + Self.firstMuscles
    }

    /// A fourth main muscle is ignored.
    mutating func toggle(_ g: MuscleGroup) {
        if primary.contains(g) { primary.removeAll { $0 == g } } else if primary.count < Self.primaryMax { primary.append(g) }
    }

    /// `e` as the form leaves it, or nil with something missing, which the fields then say.
    mutating func applied(to e: Exercise) -> Exercise? {
        checked = true
        guard nameError == nil, let log else { return nil }
        var changed = e
        changed.names = .init(trimmed)
        changed.primary = primary
        changed.secondary = Array(secondary.filter { !primary.contains($0) }.prefix(Self.secondaryMax))
        changed.equipment = equipment
        changed.logType = log.logType
        changed.stopwatch = log.usesStopwatch
        return changed
    }
}

/// BibliotecaExercicios · criar (RF-SAU-EXERCICIO-003, -004): the fields of a family exercise, for the library and for the
/// page of the exercise.
struct ExerciseForm: View {
    @Binding var draft: ExerciseDraft
    @Environment(\.horizontalSizeClass) private var sizeClass

    var body: some View {
        VStack(alignment: .leading, spacing: MfpSpace.s4) {
            MfpField(T.commonName, text: $draft.name, error: draft.nameError)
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
            selectField(T.exercisesEquipment, value: MuscleNames.name(draft.equipment)) {
                ForEach([Equipment.other, .dumbbellPair, .dumbbellSingle, .barbell, .machine, .bodyweight, .cable, .kettlebell, .band], id: \.self) { e in
                    Button(MuscleNames.name(e)) { draft.equipment = e }
                }
            }
            // "Como registrar" é um campo de escolha, como o Equipamento (r11).
            selectField(T.exercisesHowToLog, value: draft.log?.name ?? "", help: draft.log?.hint, error: draft.logError) {
                ForEach(LogChoice.allCases, id: \.self) { c in
                    Button(c.name) { draft.log = c }
                }
            }
            MfpParagraph(T.exercisesCreateHelp, size: 14, style: .subheadline, lineHeight: 1.45, color: MfpColor.textSecondary)
        }
        // `mfp-screen__body--form`: até 560 pt, centralizado.
        .frame(maxWidth: 560, alignment: .leading)
        .frame(maxWidth: .infinity)
    }

    @ViewBuilder private var muscleChips: some View {
        ForEach(draft.offered, id: \.self) { g in
            MfpChip(MuscleNames.name(g), selected: draft.primary.contains(g)) { draft.toggle(g) } leading: { EmptyView().frame(width: 0) }
        }
        if !draft.allMuscles { MfpChip(T.exercisesMoreMuscles) { draft.allMuscles = true } }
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
}
