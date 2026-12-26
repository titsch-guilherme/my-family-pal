import MFPDesignSystem
import SwiftUI

/// BibliotecaExercicios · criar (RF-SAU-EXERCICIO-003, -004): the fields of a family exercise, new, copied from a base one
/// or being changed.
struct ExerciseForm: View {
    @Binding var draft: ExerciseDraft
    /// The groups offered before "Mais…": the four of the prototype and the ones the exercise already has.
    @State private var offered: [MuscleGroup]
    @Environment(\.horizontalSizeClass) private var sizeClass

    init(draft: Binding<ExerciseDraft>) {
        _draft = draft
        let four: [MuscleGroup] = [.glutes, .quadriceps, .hamstrings, .calves]
        _offered = State(initialValue: draft.wrappedValue.primary.filter { !four.contains($0) } + four)
    }

    /// The options of the prototype first, then the rest of the catalog.
    private static let equipment: [Equipment] = {
        let first: [Equipment] = [.other, .dumbbellPair, .dumbbellSingle, .barbell, .machine, .bodyweight]
        return first + Equipment.allCases.filter { !first.contains($0) }
    }()

    var body: some View {
        VStack(alignment: .leading, spacing: MfpSpace.s4) {
            MfpField(T.commonName, text: $draft.name, maxLength: ExerciseRules.nameMax)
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
                ForEach(Self.equipment, id: \.self) { e in Button(MuscleNames.name(e)) { draft.equipment = e } }
            }
            // "Como registrar" é um campo de escolha, como o Equipamento (r11).
            selectField(T.exercisesHowToLog, value: MuscleNames.name(draft.record), help: recordHelp) {
                ForEach(RecordChoice.allCases, id: \.self) { c in Button(MuscleNames.name(c)) { draft.record = c } }
            }
            MfpParagraph(T.exercisesCreateHelp, size: 14, style: .subheadline, lineHeight: 1.45, color: MfpColor.textSecondary)
        }
        // `mfp-screen__body--form`: até 560 pt, centralizado.
        .frame(maxWidth: 560, alignment: .leading)
        .frame(maxWidth: .infinity)
    }

    /// What the choice means, for the two ways of counting the time (C05).
    private var recordHelp: String? {
        switch draft.record {
        case .countdown: T.exercisesLogTypeCountdownHint
        case .stopwatch: T.exercisesLogTypeStopwatchHint
        case .weightReps, .reps, .distanceDuration: nil
        }
    }

    @ViewBuilder private var muscleChips: some View {
        ForEach(offered, id: \.self) { g in
            MfpChip(MuscleNames.name(g), selected: draft.primary.contains(g)) { draft.toggle(g) } leading: { EmptyView().frame(width: 0) }
        }
        if offered.count < MuscleGroup.allCases.count {
            MfpChip(T.exercisesMoreMuscles) { offered += MuscleGroup.allCases.filter { !offered.contains($0) } }
        }
    }

    /// Campo de escolha (`select.mfp-field__input`): rótulo em cima e o valor no campo; o menu lista as opções.
    private func selectField<Options: View>(_ label: String, value: String, help: String? = nil, @ViewBuilder options: () -> Options) -> some View {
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
                .overlay(RoundedRectangle(cornerRadius: MfpRadius.md).strokeBorder(MfpColor.borderControl, lineWidth: 1))
            }
            .accessibilityLabel(label)
            .accessibilityValue(value)
            .accessibilityHint(help ?? "")
            if let help { MfpFieldMessage(help) }
        }
    }
}
