import MFPDesignSystem
import SwiftUI

/// Secondary text that explains a choice (`.mfp-field__help`, 12/1.45) or, with `block`, a list (`.tp-block__hint`, 13/1.4).
struct HealthHint: View {
    let text: String
    let block: Bool
    init(_ text: String, block: Bool = false) { self.text = text; self.block = block }
    var body: some View {
        Text(text).font(block ? MfpFont.sans(13, .footnote) : MfpFont.sans(12, .caption)).foregroundStyle(MfpColor.textSecondary)
            .mfpLineHeight(block ? 1.4 : 1.45, size: block ? 13 : 12).fixedSize(horizontal: false, vertical: true)
    }
}

/// TreinosPlano · novoTreino, novoTreinoSemanal and novoTreinoSemPlano (RF-SAU-TREINO-003 C05 to C09).
struct NewWorkoutSheet: View {
    @Bindable var model: TrainingModel
    let onChooseExercises: (NewWorkoutDraft) -> Void

    var body: some View {
        if let form = model.newWorkout {
            MfpContainedSheet(T.workoutsNewWorkout, closeLabel: T.commonClose, unsaved: form.name != form.suggested, onDismiss: { model.sheet = nil }) {
                VStack(alignment: .leading, spacing: MfpSpace.s4) {
                    MfpField(T.workoutsWorkoutName, text: Binding(get: { model.newWorkout?.name ?? "" }, set: { model.newWorkout?.name = $0 }),
                             error: form.tried && !form.valid ? T.commonNameInvalid : nil, startsSelected: true, onSubmit: choose)
                    place(form)
                    // The first workout of a plan being created cannot stay out of it.
                    if form.place != .none, !form.full, form.newPlan == nil {
                        MfpCheckbox(T.workoutsFreeWorkoutChoice, isOn: Binding(get: { model.newWorkout?.free ?? false }, set: { model.newWorkout?.free = $0 }),
                                    description: T.workoutsFreeWorkoutChoiceHint, card: true)
                    }
                    MfpButton(T.workoutsChooseExercises, large: true, action: choose)
                    if form.existing, !form.full { MfpButton(T.workoutsUseExistingWorkout, variant: .text) { model.useExisting() } }
                }
                .padding(.horizontal, MfpSpace.s5).padding(.top, 6).padding(.bottom, MfpSpace.s2)  // .tp-form
            }
        }
    }

    private func choose() { if let draft = model.chooseExercises() { onChooseExercises(draft) } }

    @ViewBuilder private func place(_ form: NewWorkoutForm) -> some View {
        switch form.place {
        case .none: HealthHint(T.workoutsNewWorkoutNoPlan)
        case .cycle(let days):
            if form.full { HealthHint(T.workoutsNewWorkoutPlanFull(PlanRules.maxPositions)) }
            else if !form.free { HealthHint(T.workoutsNewWorkoutAtEnd(T.workoutsDayN(days + 1))) }
        case .week: if !form.free { weekdays(form) }
        }
    }

    private func weekdays(_ form: NewWorkoutForm) -> some View {
        VStack(alignment: .leading, spacing: MfpSpace.s2) {
            Text(T.workoutsNewWorkoutDay).font(MfpFont.label).foregroundStyle(MfpColor.textPrimary).accessibilityHidden(true)
            ChipFlow(spacing: 8) {
                ForEach(Weekday.allCases, id: \.self) { d in
                    // "Seg · A": the workout already on that day, which the new one would replace.
                    let there = form.newPlan == nil ? model.data?.days.first { $0.weekday == d }?.workout?.name : nil
                    MfpChip(there.map { T.healthJoinDot(Fmt.weekdayShort(d), String($0.prefix(1))) } ?? Fmt.weekdayShort(d),
                            selected: form.weekday == d, check: false) { model.newWorkout?.weekday = d }
                        .accessibilityLabel(there.map { T.healthJoinDot(Fmt.weekdayLong(d), $0) } ?? Fmt.weekdayLong(d))
                }
            }
            .accessibilityElement(children: .contain)
            .accessibilityLabel(T.workoutsNewWorkoutDay)
            HealthHint(T.workoutsNewWorkoutDayHelp)
        }
    }
}

/// "Por dia da semana" (RF-SAU-TREINO-006 C01, -010 C08): each weekday gets a workout or a rest, and an optional time.
struct WeekSheet: View {
    @MfpLargeTextOnPhone private var largeText
    @Bindable var model: TrainingModel

    var body: some View {
        if let form = model.week {
            MfpContainedSheet(T.workoutsPlanByWeekday, closeLabel: T.commonClose, onDismiss: { model.sheet = nil }) {
                VStack(alignment: .leading, spacing: MfpSpace.s4) {
                    ForEach(Weekday.allCases, id: \.self) { row($0, form) }
                }
                .padding(.horizontal, MfpSpace.s5).padding(.top, 6)
            } actions: {
                MfpButton(T.commonSave) { Task { await model.saveWeek() } }
                    .disabled(!form.valid)
                    .padding(.horizontal, MfpSpace.s5).padding(.top, MfpSpace.s3)
            }
        }
    }

    private func row(_ d: Weekday, _ form: WeekForm) -> some View {
        let day = Fmt.weekdayLong(d)
        let workouts = model.data?.workouts ?? []
        let chosen = form.workouts[d]
        // The boxes line up even where the label of the time takes two lines.
        return (largeText ? AnyLayout(VStackLayout(alignment: .leading, spacing: MfpSpace.s2)) : AnyLayout(RatioColumns(ratio: 2, spacing: MfpSpace.s2, bottom: true))) {
            VStack(alignment: .leading, spacing: 6) {
                Text(day).font(MfpFont.label).foregroundStyle(MfpColor.textPrimary).accessibilityHidden(true)
                Menu {
                    Button(T.workoutsRest) { model.week?.workouts[d] = nil }
                    ForEach(workouts) { w in Button(w.name) { model.week?.workouts[d] = w.id } }
                } label: {
                    Text(workouts.first { $0.id == chosen }?.name ?? T.workoutsRest).font(MfpFont.body).foregroundStyle(MfpColor.textPrimary).lineLimit(largeText ? nil : 1)
                        .frame(maxWidth: .infinity, alignment: .leading)
                        .padding(.horizontal, 14).frame(minHeight: 48)
                        .background(MfpColor.bgSurface, in: .rect(cornerRadius: MfpRadius.md))
                        .overlay(RoundedRectangle(cornerRadius: MfpRadius.md).strokeBorder(MfpColor.borderControl, lineWidth: 1))
                }
                .accessibilityLabel(day)
                .accessibilityValue(workouts.first { $0.id == chosen }?.name ?? T.workoutsRest)
            }
            MfpField(T.workoutsTimeOf(day), text: Binding(get: { model.week?.times[d] ?? "" }, set: { model.week?.times[d] = $0 }), maxLength: 5)
                .disabled(chosen == nil)
        }
    }
}
