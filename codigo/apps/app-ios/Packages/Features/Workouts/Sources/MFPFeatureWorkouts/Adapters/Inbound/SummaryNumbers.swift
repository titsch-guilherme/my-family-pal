import MFPDesignSystem
import SwiftUI

/// Os números, o mapa muscular e os exercícios do ResumoTreino, antes de salvar e no treino já salvo (RF-SAU-EXECUCAO-007
/// e -017). Com `editing`, tocar numa série abre a correção dela; sem, a lista é só para ler.
struct SummaryNumbers: View {
    let summary: SessionSummary
    let wide: Bool
    let regular: Bool
    var editing: SummaryModel?
    @State private var showAll = false
    @MfpLargeTextOnPhone private var largeText

    /// "Mandou bem, Guilherme. Você bateu 2 recordes hoje."
    static func praise(_ name: String, records: Int) -> String {
        if records == 0 { return T.summarySubtitleNoRecords(name) }
        return T.summarySubtitle(name, records == 1 ? T.summaryCountRecordsOne(1) : T.summaryCountRecords(records))
    }

    @ViewBuilder var body: some View {
        LazyVGrid(columns: Array(repeating: GridItem(.flexible(), spacing: MfpSpace.s3), count: largeText ? 1 : regular ? 4 : 2), spacing: MfpSpace.s3) {
            stat(T.summaryDuration, Fmt.duration(minutes: summary.durationMinutes))
            stat(T.summaryVolume, "\(Fmt.integer(Fmt.shownLoad(summary.volumeKg))) \(Fmt.loadUnit)")
            stat(T.summarySets, "\(summary.sets)")
            stat(T.summaryRecords, "\(summary.records)", accent: summary.records > 0)
        }
        // Sem série feita, não há lista de exercícios (como o protótipo `semRecorde`, r11).
        let hasSets = summary.sets > 0
        if wide {
            HStack(alignment: .top, spacing: MfpSpace.s4) {
                muscles(summary).frame(maxWidth: .infinity)
                if hasSets { exercises(summary).frame(maxWidth: .infinity) } else { Color.clear.frame(maxWidth: .infinity, maxHeight: 1) }
            }
        } else {
            muscles(summary)
            if hasSets { exercises(summary) }
        }
    }

    private func stat(_ title: String, _ value: String, accent: Bool = false) -> some View {
        VStack(alignment: .leading, spacing: 2) {
            // `.mfp-stat`: dt 500 12/1.3, dd 600 22/1.2 (68 pt com os 12 de respiro).
            Text(title).font(MfpFont.sans(12, .caption, .medium)).foregroundStyle(accent ? MfpColor.accentFg : MfpColor.textSecondary)
                .mfpLineHeight(1.3, size: 12)
            Text(value).font(MfpFont.serif(22, .title2)).monospacedDigit().foregroundStyle(accent ? MfpColor.accentFg : MfpColor.textPrimary)
                .mfpLineHeight(1.2, size: 22, serif: true)
        }
        .frame(maxWidth: .infinity, alignment: .leading)
        .padding(MfpSpace.s3)
        .background(accent ? MfpColor.accentBg : MfpColor.bgSubtle, in: .rect(cornerRadius: MfpRadius.md))
        .accessibilityElement(children: .combine)
    }

    private func muscles(_ sum: SessionSummary) -> some View {
        MfpCard {
            Text(T.summaryMusclesWorked).font(MfpFont.title).foregroundStyle(MfpColor.textPrimary).accessibilityAddTraits(.isHeader)
            WorkoutMuscles.map(primary: sum.primary, secondary: sum.secondary).padding(.top, 4)
            MfpMuscleLegend(primary: T.healthMusclePrimary, secondary: T.healthMuscleSecondary)
        }
    }

    private func exercises(_ sum: SessionSummary) -> some View {
        // Os quatro primeiros, na ordem do treino; o resto atrás de "Ver os outros N exercícios" (r12).
        let shown = showAll ? sum.exercises : Array(sum.exercises.prefix(4))
        return VStack(alignment: .leading, spacing: 10) {
            // A lista traz só os que têm série feita (RN-SAU-EXECUCAO-008) e o título conta os da lista (r12, `incompleto`:
            // "6 exercícios").
            Text(Fmt.exercises(sum.exercises.count)).font(MfpFont.title).foregroundStyle(MfpColor.textPrimary).accessibilityAddTraits(.isHeader)
            ForEach(Array(shown.enumerated()), id: \.offset) { _, row in exerciseCard(row) }
            if !showAll && sum.exercises.count > 4 {
                Button(T.summaryViewOthers(sum.exercises.count - 4)) { showAll = true }.buttonStyle(.mfp(.text, fullWidth: false))
            }
        }
        .frame(maxWidth: .infinity, alignment: .leading)
    }

    private func exerciseCard(_ row: SessionSummary.ExerciseRow) -> some View {
        let e = row.exercise
        let perDumbbell = e.exercise.equipment == .dumbbellPair && e.exercise.logType.hasLoad
        return VStack(alignment: .leading, spacing: 0) {
            (largeText ? AnyLayout(VStackLayout(alignment: .leading, spacing: 2)) : AnyLayout(HStackLayout(alignment: .firstTextBaseline, spacing: 8))) {
                Text(e.exercise.name(Fmt.language)).font(MfpFont.sans(15, .subheadline, .bold)).foregroundStyle(MfpColor.textPrimary)
                    .mfpLineHeight(1.3, size: 15)  // .rs-ex h3: 700 15/1.3
                if !largeText { Spacer(minLength: 0) }
                Text(perDumbbell ? T.healthJoinDot(Fmt.sets(row.rows.count), T.healthPerDumbbell) : Fmt.sets(row.rows.count))
                    .font(MfpFont.sans(13, .footnote)).foregroundStyle(MfpColor.textSecondary)
            }
            if let from = e.swappedFrom {
                // .rs-swapped é um <p>: 500 12/1.3 com a margem padrão de 1em (12); embaixo ela colapsa com os 8 da tabela.
                Text(T.summarySwappedToday(from.name(Fmt.language))).font(MfpFont.sans(12, .caption, .medium)).foregroundStyle(MfpColor.infoFg)
                    .mfpLineHeight(1.3, size: 12).fixedSize(horizontal: false, vertical: true)
                    .padding(.top, 12).padding(.bottom, 4)
            }
            VStack(spacing: 0) {
                HStack(spacing: 0) {
                    // Colunas fixas como o SetRow (DIV-069): Série 44, 1RM 112, carga × repetições com o resto.
                    Text(T.healthColSet).mfpSetColumn()
                    Text(T.summaryColWeightReps).frame(maxWidth: .infinity, alignment: .leading)
                    Text(T.summaryCol1rm).frame(width: largeText ? nil : 112, alignment: .trailing)
                }
                .font(MfpFont.sans(12, .caption, .medium)).foregroundStyle(MfpColor.textSecondary)
                .mfpLineHeight(1.3, size: 12).padding(.vertical, 4)  // .rs-sets th: 500 12/1.3, 4 de respiro
                ForEach(row.rows, id: \.index) { r in
                    HStack(spacing: 0) {
                        Text("\(r.index + 1)").mfpSetColumn()
                        setValue(r, e)
                        Text(oneRm(r, e.exercise)).frame(width: largeText ? nil : 112, alignment: .trailing)
                    }
                    .font(MfpFont.sans(14, .subheadline)).monospacedDigit().foregroundStyle(MfpColor.textPrimary)
                    // .rs-sets td: 14/1.3, 6 de respiro, mais o 1 da borda de cima (a sobreposição não ocupa lugar).
                    .mfpLineHeight(1.3, size: 14).padding(.top, 7).padding(.bottom, 6)
                    .overlay(alignment: .top) { Rectangle().fill(MfpColor.borderDefault).frame(height: 1) }
                }
            }
            .padding(.top, 8)
            if let editing, let x = editing.edit, x.exerciseId == e.id { editRow(editing, x, e) }
        }
        .padding(MfpSpace.s4)
        .background(MfpColor.bgSurface, in: .rect(cornerRadius: MfpRadius.lg))
        .overlay(RoundedRectangle(cornerRadius: MfpRadius.lg).strokeBorder(MfpColor.borderDefault, lineWidth: 1))
    }

    /// Carga × repetições; tocar abre a correção da série, e o sublinhado diz que dá para tocar (RF-SAU-EXECUCAO-007 C06).
    @ViewBuilder private func setValue(_ r: SessionSummary.Row, _ e: SessionExercise) -> some View {
        let text = value(r.set.value, e.exercise)
        if let editing, editing.canCorrect {
            Button { editing.editSet(e.id, r.index) } label: {
                withBadge(Text(text).underline(true, color: MfpColor.borderStrong), r)
                // .rs-sets td a: 44 de altura mínima.
                .frame(maxWidth: .infinity, minHeight: 44, alignment: .leading)
                .contentShape(.rect)
            }
            .buttonStyle(.plain)
            .accessibilityLabel([T.summaryEditSet(r.index + 1), text, r.set.record ? T.healthRecordBadge : ""].filter { !$0.isEmpty }.joined(separator: ", "))
        } else {
            withBadge(Text(text), r).frame(maxWidth: .infinity, alignment: .leading)
        }
    }

    /// "Recorde" ao lado dos valores; sem largura para os dois, desce para a linha de baixo em vez de quebrar os valores.
    @ViewBuilder private func withBadge(_ text: Text, _ r: SessionSummary.Row) -> some View {
        if r.set.record {
            ViewThatFits(in: .horizontal) {
                HStack(spacing: 8) { text; recordBadge(r) }.fixedSize(horizontal: true, vertical: false)
                VStack(alignment: .leading, spacing: 2) { text; recordBadge(r) }
            }
        } else {
            text
        }
    }

    @ViewBuilder private func recordBadge(_ r: SessionSummary.Row) -> some View {
        if r.set.record {
            HStack(spacing: 4) { MfpStrokeIcon(HealthGlyph.star, size: 12); Text(T.healthRecordBadge) }
                .font(MfpFont.sans(11, .caption2, .bold)).foregroundStyle(MfpColor.accentFg)
                .padding(.horizontal, 8).padding(.vertical, 2).background(MfpColor.accentBg, in: .capsule)
        }
    }

    /// `.rs-edit`: carga, repetições e "Pronto", com 8 entre eles e 8 em cima e embaixo.
    private func editRow(_ model: SummaryModel, _ x: SummaryModel.Edit, _ e: SessionExercise) -> some View {
        HStack(alignment: .bottom, spacing: 8) {
            if e.exercise.logType.hasLoad {
                // A unidade é a de quem usa o app (RF-SAU-EXECUCAO-013).
                MfpField(T.healthJoinDot(T.healthSetN(x.set + 1), Fmt.loadUnit),
                         text: Binding(get: { model.edit?.load ?? "" }, set: { model.edit?.load = $0 }), kind: .decimal, maxLength: 7, onSubmit: model.finishEdit)
            }
            MfpField(e.exercise.logType.hasDuration ? T.summaryDuration : T.healthColReps,
                     text: Binding(get: { model.edit?.reps ?? "" }, set: { model.edit?.reps = $0 }),
                     // "1:05:00": the time is typed as it is shown (RN-SAU-EXECUCAO-017).
                     kind: e.exercise.logType.hasDuration ? .time : .integer, maxLength: e.exercise.logType.hasDuration ? 7 : 4, onSubmit: model.finishEdit)
            MfpButton(T.summaryEditDone) { model.finishEdit() }
                .disabled(model.editedValue == nil)
                .fixedSize()
        }
        .padding(.vertical, 8)
        .accessibilityElement(children: .contain)
        .accessibilityLabel(T.summaryEditSet(x.set + 1))
    }

    private func value(_ v: LoggedSet, _ e: Exercise) -> String {
        if let d = v.durationSeconds { return Fmt.setTime(d) }
        let reps = v.reps ?? 0
        guard e.logType.hasLoad, let l = v.loadKg else { return reps == 1 ? T.healthCountRepsOne(reps) : T.healthCountReps(reps) }
        return T.healthSetWeightReps(Fmt.kg(l), "\(reps)")
    }

    private func oneRm(_ r: SessionSummary.Row, _ e: Exercise) -> String {
        if let v = r.oneRepMax { return Fmt.kg(v) }
        if e.logType.hasLoad, (r.set.value.reps ?? 0) > 12 { return T.summaryOneRmOverReps("12") }
        return "—"
    }
}
