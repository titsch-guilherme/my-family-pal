import MFPDesignSystem
import SwiftUI

/// ExecucaoTreino (RF-SAU-EXECUCAO-001 a -010): exercício atual, séries com valores sugeridos, descanso automático com
/// ±15 s, superset, ações na hora (trocar, adicionar, pular), histórico sem sair, condução pelo responsável e sessão
/// esquecida. Em largura ≥ 840 pt, a lista de exercícios fica ao lado.
public struct SessionView: View {
    @Bindable var model: SessionModel
    let onExit: () -> Void
    let onLibrary: (LibraryPurpose) -> Void
    let onHistory: (String) -> Void
    let onDiscarded: () -> Void
    /// Toque no nome do exercício: o detalhe, com os relógios correndo (RF-SAU-EXECUCAO-005 C08).
    let onDetail: (String) -> Void
    @Environment(\.horizontalSizeClass) private var sizeClass
    /// The phone on its side: the top in one line and the rest in a low strip (RN-SAU-EXECUCAO-019).
    @Environment(\.verticalSizeClass) private var heightClass
    @MfpTypingOnSide private var typingOnSide
    @MfpLargeTextOnPhone private var largeText
    @Environment(\.scenePhase) private var scenePhase
    @FocusState private var field: MfpSetField?
    @AccessibilityFocusState private var reader: MfpReaderSpot?
    /// Whether the reader is on a key, and the sets done when the typing began, to know what the closing takes away.
    @State private var onKey = false
    @State private var doneAtTyping = 0
    @Environment(\.mfpFooterPanel) private var fixedPanel
    @ScaledMetric(relativeTo: .body) private var textScale: CGFloat = 1
    /// Height of the top of the workout, wherever it stands.
    @State private var topHeight: CGFloat = 0
    /// "Série N removida." com "Desfazer" (RF-SAU-EXECUCAO-003 C02).
    @State private var snackbar = MfpSnackbarCenter()

    public init(model: SessionModel, onExit: @escaping () -> Void, onLibrary: @escaping (LibraryPurpose) -> Void,
                onHistory: @escaping (String) -> Void, onDiscarded: @escaping () -> Void, onDetail: @escaping (String) -> Void = { _ in }) {
        self.model = model; self.onExit = onExit; self.onLibrary = onLibrary; self.onHistory = onHistory; self.onDiscarded = onDiscarded
        self.onDetail = onDetail
    }

    public var body: some View {
        // The timer stays inside the GeometryReader: outside it, SwiftUI may keep the measured content of the last second,
        // because nothing in it depends on the timer, and the clocks stop on the screen (DIV-527).
        GeometryReader { geo in
            TimelineView(.periodic(from: .now, by: 1)) { _ in
                if let s = model.session {
                    content(s, wide: geo.size.width >= 840 && !low, regular: sizeClass == .regular, room: room(from: geo.frame(in: .global).minY), height: geo.size.height)
                }
            }
        }
        .background(MfpColor.bgApp)
        // Sem mensagem, a camada do snackbar não pode tomar os toques do rodapé.
        .overlay(alignment: .bottom) { Color.clear.mfpSnackbar(snackbar).padding(.bottom, 88).allowsHitTesting(snackbar.current != nil) }
        .mfpDialog(isPresented: Binding(get: { model.sheet != nil }, set: { if !$0 { model.sheet = nil } })) { LiveLayer { sheets } }
        .mfpDialog(isPresented: Binding(get: { model.isForgotten && !model.resumeHandled }, set: { if !$0 { model.resumeHandled = true } })) { resumeDialog }
        .task {
            #if canImport(ActivityKit) && os(iOS)
            WorkoutLiveActivityBridge.session = model
            #endif
            await model.loadMembers()
        }
        // Four times a second, for the signals and the end of the clock of the set not to be late.
        .task(id: model.session?.timer != nil) {
            while model.session?.timer != nil, !Task.isCancelled {
                model.tick()
                try? await Task.sleep(for: .milliseconds(250))
            }
        }
        .onChange(of: scenePhase) { _, phase in if phase == .active { Task { await model.becameActive() } } }
        .onChange(of: model.session, initial: true) { _, _ in model.syncFields() }
        // Fechar o teclado com a série atual preenchida registra a série (RN-SAU-EXECUCAO-004).
        .onChange(of: field) { old, new in
            if old == nil { doneAtTyping = setsDone; onKey = false }
            if old != nil, new == nil {
                let place = SessionReader.place(reader, onKey: onKey)
                model.keyboardClosed()
                Task { await keyboardLeft(place) }
            }
        }
        // Once the keyboard is closing, the reader leaving a key by itself does not count.
        .onReceive(SessionReader.moves) { _ in
            if field != nil, let top = MfpKeyboard.shared.top { onKey = SessionReader.isKey(SessionReader.focused, keyboardTop: top) }
        }
    }

    // MARK: Screen reader

    private var setsDone: Int { model.session?.exercises.reduce(0) { $0 + $1.doneCount } ?? 0 }

    /// Half a second after the keyboard closes, when what it took with it is already gone.
    private func keyboardLeft(_ place: SessionReader.Place) async {
        guard SessionReader.isOn else { return }
        let logged = setsDone > doneAtTyping
        try? await Task.sleep(for: .milliseconds(500))
        // A sheet that opened meanwhile has the reader, and so does another field.
        guard model.sheet == nil, field == nil,
              let spot = SessionReader.destination(from: place, lost: SessionReader.focused == nil, logged: logged) else { return }
        await send(to: spot)
    }

    /// The part that comes in has the same spot as the one that left, and the focus only moves when the value changes.
    @discardableResult private func send(to spot: MfpReaderSpot) async -> Bool {
        reader = nil
        try? await Task.sleep(for: .milliseconds(100))
        reader = spot
        try? await Task.sleep(for: .milliseconds(900))
        return reader == spot
    }

    /// Sem rede depois de reabrir o app, o nome vem guardado com a sessão.
    private func memberName(_ s: WorkoutSession) -> String? { model.members.first { $0.id == s.memberId }?.name ?? s.member?.name }
    private func guardian(_ s: WorkoutSession) -> Bool { s.recordedBy != s.memberId }

    // MARK: Conteúdo

    private var low: Bool { heightClass == .compact }

    /// The rest or the clock of the set is on screen, in the set that comes next.
    private func running(_ s: WorkoutSession) -> Bool { (s.rest != nil || model.clock != nil) && s.current?.currentSetIndex != nil }

    /// On its side with a large text, the strip and the action go right after the current set and scroll with it.
    private func footerScrolls(_ s: WorkoutSession, room: MfpTypingRoom, height: CGFloat) -> Bool {
        low && running(s) && room.panel == .full && !MfpLowFooter.fits(space: height - topHeight, textScale: textScale)
    }

    /// Only while a set is being typed: the keyboard of a sheet over the workout changes nothing here.
    private func room(from top: CGFloat) -> MfpTypingRoom {
        if let fixedPanel { return MfpTypingRoom(panel: fixedPanel) }
        guard field != nil, let keyboard = MfpKeyboard.shared.top else { return MfpTypingRoom(space: nil) }
        return MfpTypingRoom(space: keyboard - top - topHeight, textScale: textScale)
    }

    private func header(_ s: WorkoutSession) -> some View {
        VStack(spacing: 0) {
            if guardian(s), let name = memberName(s) {
                HStack(spacing: MfpSpace.s2) {
                    MfpStrokeIcon(HealthGlyph.person, size: 18)
                    Text(T.healthJoinDot(T.sessionMemberWorkout(name), T.sessionLoggedByYou))
                }
                .font(MfpFont.sans(13, .footnote, .bold)).foregroundStyle(MfpColor.infoFg)
                .frame(maxWidth: .infinity, alignment: .leading)
                .padding(.horizontal, MfpSpace.s4).padding(.vertical, MfpSpace.s2)
                .background(MfpColor.infoBg)
            }
            top(s)
            if s.exercises.isEmpty {
                // Treino livre ainda vazio: "Treino livre · nenhum exercício ainda" entre as setas, que ainda não têm destino,
                // sem segmentos (RF-SAU-EXECUCAO-001 C03).
                MfpStepProgress(steps: [], label: T.healthJoinDot(s.workoutName, T.sessionNoExercisesYet),
                                nav: .init(previous: T.sessionPreviousExercise, next: T.sessionNextExercise, onPrevious: nil, onNext: nil))
                    .frame(maxWidth: .infinity, alignment: .leading)
                    .padding(.horizontal, MfpSpace.s4).padding(.top, 4)
            } else {
                progress(s).padding(.horizontal, MfpSpace.s4).padding(.top, 4)
            }
        }
        .onGeometryChange(for: CGFloat.self) { $0.size.height } action: { topHeight = $0 }
    }

    private func content(_ s: WorkoutSession, wide: Bool, regular: Bool, room: MfpTypingRoom, height: CGFloat) -> some View {
        let inline = footerScrolls(s, room: room, height: height)
        let footer: AnyView? = inline ? AnyView(VStack(spacing: 0) { panel(s, room: room); dock(s, regular: regular, room: room) }) : nil
        return VStack(spacing: 0) {
            if !room.topScrolls { header(s) }
            ScrollView { VStack(spacing: 0) {
                if room.topScrolls { header(s) }
                // `.ex-wrap`: a coluna principal já tem o respiro de 16 pt; a lista do treino fica a 24 pt da borda
                // direita (DIV-071, r12), na largura toda da área de conteúdo. Only the list comes and goes with the width: the
                // main column is the same view in both, for the field to keep the focus and the text when an iPad turns (DIV-2865).
                HStack(alignment: .top, spacing: MfpSpace.s6) {
                    // Its own height: the stack would offer it less, and the current set, with "por halter" under the field, would shrink.
                    main(s, footer: footer).fixedSize(horizontal: false, vertical: true)
                    if wide {
                        // Treino livre ainda vazio: a coluna da lista fica vazia (protótipo `livre`, r11).
                        if s.exercises.isEmpty { Color.clear.frame(width: 360, height: 1) } else { side(s).frame(width: 360) }
                    }
                }
                .padding(.trailing, wide ? MfpSpace.s6 : 0)
                if room.actionScrolls { dock(s, regular: regular, room: room) }
            } }
            .frame(maxWidth: wide ? .infinity : 720)
            .frame(maxWidth: .infinity)
            // O teclado numérico do iPhone não tem tecla de fechar: arrastar a tela o fecha, e a série é registrada
            // (RF-SAU-EXECUCAO-002 C08).
            .mfpScrollsWithKeyboard()
            .scrollBounceBehavior(.always)
            // Deslizar para a esquerda vai ao próximo exercício (do último, ao resumo, RF-SAU-EXECUCAO-007 C05); para a direita,
            // ao anterior (RF-SAU-EXECUCAO-005 C05).
            .mfpSwipePages(.workout, onPrevious: s.exercises.isEmpty ? nil : { model.goPrevious() },
                           onNext: s.exercises.isEmpty ? nil : { model.goNext() })
            // On a short screen the page scrolls and the clock keeps its size: it would split the height with the page and shrink.
            VStack(spacing: 0) {
                if !inline { panel(s, room: room) }
                if !room.actionScrolls, !inline { dock(s, regular: regular, room: room) }
            }
            .layoutPriority(1)
        }
        // Contagem sonora dos últimos 3 s com o app aberto (ADR-0039; fora do app, o aviso local toca o som). Here, and not in
        // the panel, which leaves the screen while there is no room for it.
        .onChange(of: model.restShown) { old, v in
            if let v, old != nil, RestCues.plays(remaining: v, soundOn: model.restSound) { RestSoundPlayer.play() }
            let takes = SessionReader.restTakes(reader, typing: field != nil)
            if model.restChanged(from: old, to: v, announces: !takes) {
                RestSoundPlayer.vibrate()
                // Not taken there after all: the end is still said.
                if takes { Task { if await !send(to: .rest) { model.announceRestEnd() } } }
            }
        }
        // Each main action is a button of its own, for a touch that begins on one not to end on another: the reader goes along.
        .onChange(of: dockAction(s, room: room)) { old, _ in
            if reader == .action, !(old == .skipRest && model.restShown == 0) { Task { await send(to: .action) } }
        }
    }

    private func setAction(_ glyph: String, _ text: String, _ action: @escaping () -> Void) -> some View {
        Button(action: action) {
            HStack(spacing: MfpSpace.s2) { MfpStrokeIcon(glyph, size: 20); Text(text) }
                .font(MfpFont.sans(15, .subheadline, .semibold)).foregroundStyle(MfpColor.actionPrimaryBg)
                .frame(maxWidth: .infinity, minHeight: 48, alignment: .leading)
                .padding(.horizontal, MfpSpace.s4)
                .contentShape(.rect)
        }
        .buttonStyle(.plain)
    }

    private func top(_ s: WorkoutSession) -> some View {
        HStack(spacing: MfpSpace.s2) {
            Button(action: onExit) { MfpChevron(back: true) }
                .buttonStyle(.mfpIcon())
                .accessibilityLabel(T.sessionExit)
                .mfpReader($reader, at: .moved("exit"))
            Group {
                if low {
                    ViewThatFits(in: .horizontal) {
                        HStack(spacing: 4) { title(s) }
                        VStack(alignment: .leading, spacing: 0) { title(s) }
                    }
                    .frame(maxWidth: .infinity, alignment: .leading)
                } else {
                    VStack(spacing: 0) { title(s) }.frame(maxWidth: .infinity)
                }
            }
            .lineLimit(1)
            if low, !s.exercises.isEmpty {
                MfpStepNav(T.sessionStep(s.currentIndex + 1, s.exercises.count), nav: stepNav).lineLimit(1).fixedSize().layoutPriority(1)
            }
            Button { if s.current != nil { model.sheet = .menu } } label: { MfpStrokeIcon(HealthGlyph.more) }
                .buttonStyle(.mfpIcon())
                .accessibilityLabel(T.sessionExerciseActions)
                .mfpReader($reader, at: .moved("menu"))
        }
        .padding(.horizontal, MfpSpace.s4).padding(.top, low ? 2 : MfpSpace.s2)
    }

    /// The name of the workout and its clock, side by side or one over the other.
    @ViewBuilder private func title(_ s: WorkoutSession) -> some View {
        Text(guardian(s) ? T.healthJoinDot(s.workoutName, memberName(s) ?? "") : s.workoutName)
            .font(MfpFont.sans(15, .subheadline, .semibold)).foregroundStyle(MfpColor.textPrimary)
        if model.isPreview {
            // Sem iniciar, o resumo do treino no lugar do relógio.
            Text(T.healthJoinDot(Fmt.exercises(s.exercises.count), Fmt.sets(s.exercises.reduce(0) { $0 + $1.sets.count })))
                .font(MfpFont.sans(14, .subheadline, .semibold)).foregroundStyle(MfpColor.textSecondary)
        } else {
            clock(s)
        }
    }

    /// `.ex-clock`: o relógio do treino pausa e retoma o treino (RF-SAU-EXECUCAO-011); em pausa, fundo de atenção.
    private func clock(_ s: WorkoutSession) -> some View {
        let paused = s.pausedAt != nil
        let time = Fmt.clock(model.elapsedSeconds, pad: false)
        let text = paused ? T.sessionPausedAt(time) : T.sessionElapsed(time)
        return Button { model.togglePause() } label: {
            HStack(spacing: 6) {
                MfpStrokeIcon(paused ? HealthGlyph.play : HealthGlyph.pause, size: 16)
                Text(text).monospacedDigit()
            }
            .font(MfpFont.sans(14, .subheadline, .semibold))
            .foregroundStyle(paused ? MfpColor.warningFg : MfpColor.textSecondary)
            .padding(.horizontal, 12).frame(minHeight: 44)
            .background(paused ? MfpColor.warningBg : .clear, in: .capsule)
            .contentShape(.capsule)
        }
        .buttonStyle(.plain)
        .accessibilityLabel(paused ? T.sessionResumeWorkout : T.sessionPauseWorkout)
        .accessibilityValue(text)
        .mfpReader($reader, at: .moved("clock"))
    }

    /// Um segmento por exercício da sessão; `page` é o exercício na tela, ou nil no resumo.
    static func steps(_ s: WorkoutSession, page: Int?) -> [(MfpStepProgress.Step, String)] {
        let total = s.exercises.count
        return s.exercises.enumerated().map { i, e in
            let name = e.exercise.name(Fmt.language)
            if i == page { return (.current, T.sessionStepItemCurrent(i + 1, total, name)) }
            if e.skipped { return (.skipped, T.sessionStepItemSkipped(i + 1, total, name)) }
            if e.isComplete { return (.done, T.sessionStepItemDone(i + 1, total, name)) }
            if e.isPartial { return (.partial, "\(T.sessionStepItem(i + 1, total, name)) (\(T.sessionStepPartial(e.doneCount, e.sets.count)))") }
            return (.pending, T.sessionStepItem(i + 1, total, name))
        }
    }

    private var stepNav: MfpStepProgress.Nav {
        .init(previous: T.sessionPreviousExercise, next: model.isLastExercise && !model.isPreview ? T.sessionSummaryPage : T.sessionNextExercise,
              onPrevious: model.canGoPrevious ? { model.goPrevious() } : nil,
              onNext: model.isPreview && model.isLastExercise ? nil : { model.goNext() })
    }

    private func progress(_ s: WorkoutSession) -> some View {
        let total = s.exercises.count
        let steps = Self.steps(s, page: s.currentIndex)
        var label = T.sessionStep(s.currentIndex + 1, total)
        // The approved screens name the first exercise here, except in the ones done by time.
        if s.currentIndex == 0, let e = s.current, !e.exercise.logType.hasDuration { label = T.healthJoinDot(label, e.exercise.name(Fmt.language)) }
        if let skipped = s.exercises.prefix(s.currentIndex).last(where: \.skipped) {
            label = T.healthJoinDot(label, T.sessionSkipped(skipped.exercise.name(Fmt.language)))
        }
        // Um grupo com nome: os segmentos, as setas e o rótulo continuam lidos um a um (o rótulo sozinho os apagava).
        // O último segmento é a última página, o resumo (RF-SAU-EXECUCAO-007 C05).
        let summary = MfpStepProgress.Summary(label: T.sessionSummaryPage, current: false, enabled: s.exercises.contains { $0.doneCount > 0 })
        // On its side, the arrows and "Exercício N de M" are in the top bar.
        return MfpStepProgress(steps: steps, label: low ? nil : label, nav: low ? nil : stepNav, summary: summary) { i in
            if i == s.exercises.count { model.finish() } else { model.go(to: i) }
        }
            .accessibilityElement(children: .contain).accessibilityLabel(T.sessionExercises)
    }

    @ViewBuilder private func main(_ s: WorkoutSession, footer: AnyView?) -> some View {
        VStack(alignment: .leading, spacing: 0) {
            if let e = s.current {
                let group = SessionRules.group(of: s.currentIndex, in: s)
                // Com todas as séries do grupo feitas, não há mais o que alternar.
                if group.count > 1, let pos = group.firstIndex(of: s.currentIndex), group.contains(where: { !s.exercises[$0].isComplete }) {
                    // No último do grupo, o anterior vem primeiro: o descanso começa sempre depois do último.
                    let names = group.map { s.exercises[$0].exercise.name(Fmt.language) }
                    let before = names[min(pos, names.count - 2)]
                    let rest = group.map { s.exercises[$0].restSeconds }.reduce(0, +)
                    Text(Self.boldFirst(T.sessionSupersetBanner(pos + 1, group.count, before, names[names.count - 1], Fmt.clock(rest)),
                                        before))
                        .font(MfpFont.sans(13, .footnote, .medium)).foregroundStyle(MfpColor.textPrimary)
                        .frame(maxWidth: .infinity, alignment: .leading)
                        .padding(.vertical, 10).padding(.horizontal, 12)
                        .background(MfpColor.moduleSaudeBg, in: UnevenRoundedRectangle(bottomTrailingRadius: MfpRadius.md, topTrailingRadius: MfpRadius.md))
                        .overlay(alignment: .leading) { Rectangle().fill(MfpColor.moduleSaudeFg).frame(width: 3) }
                        .padding(.horizontal, MfpSpace.s4).padding(.top, MfpSpace.s2).padding(.bottom, 4)
                }
                head(e)
                // On its side, the shortcuts and the notes come after the sets.
                if !low { chips(e) }
                if !model.isPreview, let g = model.loadSuggestion { LoadTip(suggestion: g, onUse: model.suggestionUsable ? { model.useSuggestion() } : nil) }
                if !low { notes(e, s) }
                table(e, index: s.currentIndex, running: running(s), footer: footer)
                if low {
                    chips(e)
                    notes(e, s)
                }
            } else {
                HealthEmptyState(s.workoutName, message: T.sessionFreeBody, glyph: HealthGlyph.dumbbell)
            }
        }
        .frame(maxWidth: .infinity, alignment: .leading)
        // `mfp-screen__body`: 8 pt de respiro em cima.
        .padding(.top, low ? 4 : MfpSpace.s2)
    }

    @ViewBuilder private func notes(_ e: SessionExercise, _ s: WorkoutSession) -> some View {
        if let note = e.lastNote, !guardian(s) { noteBox(Text(Self.boldPrefix(T.sessionLastNote(note), T.sessionLastNoteLabel))) }
        if !e.note.isEmpty { noteBox(Text(T.healthNoteRef(e.note))) }
    }

    /// O rótulo em negrito no começo da frase do catálogo ("**Nota da última vez:** banco no furo 3").
    static func boldPrefix(_ text: String, _ label: String) -> AttributedString {
        var a = AttributedString(text)
        if let r = a.range(of: label) {
            let end = a.characters.index(r.upperBound, offsetBy: a.characters[r.upperBound...].first == ":" ? 1 : 0)
            a[r.lowerBound..<end].inlinePresentationIntent = .stronglyEmphasized
            a[r.lowerBound..<end].foregroundColor = MfpColor.textPrimary
        }
        return a
    }

    @ViewBuilder private func head(_ e: SessionExercise) -> some View { if low { lowHead(e) } else { fullHead(e) } }

    /// One line, without the picture; with a large text the name goes on to the next one.
    private func lowHead(_ e: SessionExercise) -> some View {
        (largeText ? AnyLayout(VStackLayout(alignment: .leading, spacing: 2)) : AnyLayout(HStackLayout(alignment: .firstTextBaseline, spacing: 12))) {
            Button { onDetail(e.exercise.id) } label: {
                Text(e.exercise.name(Fmt.language)).font(MfpFont.serif(20, .title3)).underline().foregroundStyle(MfpColor.textPrimary)
                    .contentShape(.rect)
            }
            .buttonStyle(.plain)
            .accessibilityAddTraits(.isHeader)
            .layoutPriority(1)
            Text(meta(e)).font(MfpFont.sans(13, .footnote)).foregroundStyle(MfpColor.textSecondary)
        }
        .lineLimit(largeText ? nil : 1)
        .multilineTextAlignment(.leading)
        .frame(maxWidth: .infinity, alignment: .leading)
        .padding(.horizontal, MfpSpace.s4)
    }

    private func fullHead(_ e: SessionExercise) -> some View {
        HStack(spacing: 14) {
            // `.ex-art`: o desenho de 40 com o traço de 2 no viewBox de 24 (3,33 pt).
            LibraryView.art(e.exercise, size: 72, icon: 40, radius: MfpRadius.lg, fg: MfpColor.moduleSaudeFg, bg: MfpColor.moduleSaudeBg,
                            lineWidth: 40 / 12)
            VStack(alignment: .leading, spacing: 4) {
                // Quebra como o navegador ("Remada unilateral com / halter"); o Text evitaria a palavra sozinha.
                // `.ex-name a`: o nome sublinhado abre o detalhe (RF-SAU-EXECUCAO-005 C08).
                Button { onDetail(e.exercise.id) } label: {
                    MfpParagraph(e.exercise.name(Fmt.language), .serif, size: 24, style: .title, lineHeight: 1.15, underline: true)
                        // The paragraph is a UIKit label: it would keep the tap from the button.
                        .allowsHitTesting(false).contentShape(.rect)
                }
                .buttonStyle(.plain)
                .accessibilityAddTraits(.isHeader)
                Text(meta(e)).font(MfpFont.sans(13, .footnote)).foregroundStyle(MfpColor.textSecondary).mfpLineHeight(1.35, size: 13)
            }
            .frame(maxWidth: .infinity, alignment: .leading)
        }
        .padding(.horizontal, MfpSpace.s4).padding(.top, MfpSpace.s2)
    }

    /// O exercício atual em negrito na faixa do superset, como o protótipo.
    static func boldFirst(_ text: String, _ part: String) -> AttributedString {
        var a = AttributedString(text)
        if let r = a.range(of: part) { a[r].font = MfpFont.sans(13, .footnote, .bold) }
        return a
    }

    private static func perSide(_ e: SessionExercise) -> Bool { BaseExerciseCatalog.perSide.contains(e.exercise.id) }

    private func meta(_ e: SessionExercise) -> String {
        let x = e.exercise
        let muscles = Fmt.capitalizedFirst((x.primary + x.secondary).prefix(2).map { MuscleNames.name($0).lowercased(with: Fmt.locale) }.joined(separator: ", "))
        if x.logType.hasDuration {
            let last = e.history.max { $0.date < $1.date }?.sets.compactMap(\.durationSeconds).max()
            return [muscles, MuscleNames.name(x.equipment).lowercased(with: Fmt.locale), Self.perSide(e) ? T.healthPerSide : "",
                    last.map { T.sessionLastTime(Fmt.setTime($0)) } ?? ""].filter { !$0.isEmpty }.joined(separator: " · ")
        }
        let orm: String = x.logType.hasLoad
            ? (e.history.max { $0.date < $1.date }?.bestOneRepMax).map { T.sessionLastEstimated1rm(Fmt.kg($0)) } ?? ""
            : T.sessionOneRmNotApplicable
        return [muscles, MuscleNames.name(x.equipment).lowercased(with: Fmt.locale), orm].filter { !$0.isEmpty }.joined(separator: " · ")
    }

    private func noteBox(_ text: Text) -> some View {
        text.font(MfpFont.sans(13, .footnote)).foregroundStyle(MfpColor.textSecondary)
            .frame(maxWidth: .infinity, alignment: .leading)
            .padding(.vertical, 10).padding(.horizontal, 12)
            .background(MfpColor.bgSubtle, in: .rect(cornerRadius: MfpRadius.md))
            .padding(.horizontal, MfpSpace.s4).padding(.top, 4).padding(.bottom, MfpSpace.s2)
    }

    private func chips(_ e: SessionExercise) -> some View {
        ChipFlow(spacing: MfpSpace.s2) {
            MfpChip(T.sessionRestChip(Fmt.clock(e.restSeconds)), action: { model.openRest() }) { MfpStrokeIcon(HealthGlyph.clock, size: 18) }
                .disabled(model.isPreview)
            MfpChip(T.sessionHistory, action: { model.sheet = .history }) { MfpStrokeIcon(HealthGlyph.chart, size: 18) }
            MfpChip(T.healthNote, action: { model.openNote() }) { MfpStrokeIcon(HealthGlyph.note, size: 18) }
                .disabled(model.isPreview)
            // "Pular exercício" também nos chips, como o protótipo (RF-SAU-EXECUCAO-005 C04).
            if !model.isPreview, !e.isReplaced {
                MfpChip(T.sessionSkipExercise, action: { model.skipExercise() }) { MfpStrokeIcon(HealthGlyph.skipChip, size: 18) }
            }
        }
        .padding(.horizontal, MfpSpace.s4).padding(.top, 12).padding(.bottom, 4)
    }

    private func table(_ e: SessionExercise, index: Int, running: Bool, footer: AnyView?) -> some View {
        let load = e.exercise.logType.hasLoad, timed = e.exercise.logType.hasDuration
        // Sem iniciar, nenhuma série é a atual: só os valores, sem campos e sem o que marcar (RF-SAU-EXECUCAO-001 C05).
        let current = model.isPreview ? nil : e.currentSetIndex
        // The set whose clock runs shows its target and takes no typing: "Cancelar" gives the field back.
        let clock = model.session?.timer.flatMap { $0.exercise == index ? $0 : nil }
        return VStack(spacing: 0) {
            HStack(spacing: 8) {
                Text(T.healthColSet).mfpSetColumn()
                if load { Text(Fmt.loadUnit).frame(maxWidth: .infinity, alignment: .leading) }
                Text(!timed ? T.healthColReps : Self.perSide(e) ? T.sessionTimePerSideColumn : T.sessionTimeColumn).frame(maxWidth: .infinity, alignment: .leading)
                Color.clear.frame(width: 48, height: 1)
            }
            .font(MfpFont.sans(12, .caption, .medium)).tracking(0.24).foregroundStyle(MfpColor.textSecondary)
            .padding(.horizontal, MfpSpace.s4).frame(minHeight: low ? 24 : 32)
            ForEach(Array(e.sets.enumerated()), id: \.offset) { i, set in
                let state: MfpSetRow.State = set.done ? .done : i == current ? .current : .pending
                let v = set.value, counting = clock?.set == i
                let seconds = counting ? clock?.targetSeconds : v.durationSeconds
                MfpSetRow(index: i + 1, state: state,
                         load: load ? v.loadKg.map(Fmt.load) ?? "" : nil,
                         reps: seconds.map(Fmt.setTime) ?? v.reps.map(String.init) ?? "",
                         hint: state == .current && load && e.exercise.equipment == .dumbbellPair ? T.healthPerDumbbell : nil,
                         recordLabel: set.record ? T.healthRecordBadge : nil,
                         checkLabel: model.isPreview ? nil : state == .done ? T.sessionColDone : state == .current && !counting ? T.sessionLogSetN(i + 1) : T.healthSetN(i + 1),
                         loadLabel: T.healthWeightOfSet(i + 1), repsLabel: timed ? T.sessionTimeOfSet(i + 1) : T.healthRepsOfSet(i + 1),
                         editor: state == .current && !counting && index == model.session?.currentIndex
                            ? .init(load: load ? $model.loadText : nil, reps: $model.repsText, focus: $field, time: timed,
                                    reader: $reader, onSubmit: logTyped)
                            : nil,
                         editLabel: T.sessionEditSetN(i + 1), low: low, onEdit: model.isPreview ? nil : { model.openSet(i) },
                         onCheck: counting ? nil : { if state == .current && index == model.session?.currentIndex { logTyped() } else { logged(index, i) } })
                    // Sets already done may push it down: on its side, the current one comes into view by itself.
                    .mfpKeptInView(low && running && state == .current && field == nil)
                if state == .current, let footer { footer }
            }
            // "Adicionar série" e, ao lado, "Remover série" quando há uma série por fazer que pode sair (RF-SAU-EXECUCAO-003).
            if !model.isPreview { HStack(spacing: 0) {
                // O trocado hoje que ficou na sessão tem só as séries feitas (RF-SAU-EXECUCAO-005 C12).
                if !e.isReplaced { setAction(HealthGlyph.plus, T.healthAddSet) { model.addSet() } }
                if let r = e.removableSet, index == model.session?.currentIndex {
                    setAction(HealthGlyph.minus, T.sessionRemoveSet) {
                        model.removeSet(r)
                        snackbar.show(MfpSnackbarMessage(T.sessionSetRemoved(r + 1), actionLabel: T.commonUndo)) { model.undoRemoveSet() }
                    }
                }
            }
            .overlay(alignment: .top) { Rectangle().fill(MfpColor.borderDefault).frame(height: 1) } }
        }
        .accessibilityElement(children: .contain)
        .accessibilityLabel(T.sessionSetsOf(e.exercise.name(Fmt.language)))
    }

    /// Grava os valores dos campos; com um campo vazio, o foco vai para ele e nada é gravado (Field, "Envio pelo teclado").
    private func logTyped() {
        let wasFocused = field != nil
        if model.logTyped() {
            // Já registrada: fechar o teclado agora não registra de novo.
            field = nil
            Task { await model.askPermissionIfNeeded() }
        } else if model.session?.current?.exercise.logType.hasDuration == true {
            field = .reps
            snackbar.show(MfpSnackbarMessage(T.sessionTimeInvalid, error: true))
        } else if wasFocused || model.loadText.isEmpty || model.repsText.isEmpty {
            field = model.session?.current?.exercise.logType.hasLoad == true && MfpSetFieldText.empty(model.loadText) ? .load : .reps
        }
    }

    private func logged(_ exercise: Int, _ set: Int) {
        model.logSet(exercise: exercise, set: set)
        Task { await model.askPermissionIfNeeded() }
    }

    private func side(_ s: WorkoutSession) -> some View {
        VStack(alignment: .leading, spacing: MfpSpace.s2) {
            Text(T.sessionExercises.uppercased()).font(MfpFont.sans(12, .caption, .bold)).tracking(0.96).foregroundStyle(MfpColor.textSecondary)
            VStack(spacing: 2) {
                ForEach(Array(s.exercises.enumerated()), id: \.offset) { i, e in
                    let on = i == s.currentIndex
                    HStack {
                        Text(e.exercise.name(Fmt.language)).font(MfpFont.sans(14, .subheadline, on ? .bold : .medium))
                            .foregroundStyle(on ? MfpColor.actionSecondaryFg : MfpColor.textPrimary)
                        Spacer(minLength: MfpSpace.s2)
                        Text(model.isPreview ? Fmt.sets(e.sets.count) : e.skipped ? T.sessionSideSkipped : T.sessionSetsDone(e.doneCount, e.sets.count)).font(MfpFont.sans(14, .subheadline)).foregroundStyle(MfpColor.textSecondary)
                    }
                    .padding(.vertical, 8).padding(.horizontal, 10)
                    .background(on ? MfpColor.actionSecondaryBg : .clear, in: .rect(cornerRadius: MfpRadius.md))
                }
            }
        }
        .frame(maxWidth: .infinity, alignment: .leading)
        .padding(MfpSpace.s4)
        // `.ex-side`: borda de 1 pt e `--mfp-radius-xl` (20 px no CSS dos protótipos).
        .background(MfpColor.bgSurface, in: .rect(cornerRadius: 20))
        .overlay(RoundedRectangle(cornerRadius: 20).strokeBorder(MfpColor.borderDefault, lineWidth: 1))
        // 16 pt acima da lista (margin-top do `.ex-side`, r12), além dos 8 do topo da coluna.
        .padding(.top, MfpSpace.s2 + MfpSpace.s4)
        .accessibilityElement(children: .contain)
        .accessibilityLabel(T.sessionExercises)
    }

    // MARK: Descanso, relógio da série e dock

    private func startClock() {
        switch model.startClock() {
        case .started: snackbar.dismiss()
        case .invalidTime: snackbar.show(MfpSnackbarMessage(T.sessionTimeInvalid, error: true))
        case .otherRunning(let name, let exercise):
            snackbar.show(MfpSnackbarMessage(T.sessionOtherTimerRunning(name), actionLabel: T.sessionGoToExercise(name))) { model.go(to: exercise) }
        }
    }

    /// The panel reads the time by itself: the digits change with the clock, not with the second of the screen.
    private func clockPanel(_ e: SessionExercise) -> some View {
        TimelineView(.periodic(from: .now, by: 0.25)) { _ in
            if let r = model.clock {
                let text = SetClockText(r, exercise: e.exercise.name(Fmt.language), sets: e.sets.count)
                let paused = r.timer.isPaused, counting = r.timer.phase == .run
                MfpSetTimer(title: text.title, time: text.time, meta: text.meta, progress: r.fraction, preparing: !counting, paused: paused,
                            targetReached: r.targetReached && !paused, accessibilityText: text.spoken,
                            // Taking position is too short to pause; the pause of the workout may still catch it there.
                            pause: paused ? .init(text: T.sessionResume, label: T.sessionResume, icon: HealthGlyph.play) { model.toggleClock() }
                                : counting ? .init(text: T.sessionPause, label: T.sessionPause, icon: HealthGlyph.pause) { model.toggleClock() } : nil,
                            cancel: .init(text: T.commonCancel, label: T.commonCancel, icon: HealthGlyph.close) { model.cancelClock() }, strip: low)
            }
        }
    }

    /// "Pausar" ou "Retomar" o descanso e, depois de ajustar, "Usar {tempo} sempre" (RF-SAU-EXECUCAO-004 e -011).
    private func restActions(_ held: Bool) -> [MfpRestTimer.Adjust] {
        var out: [MfpRestTimer.Adjust] = [
            held ? .init(text: T.sessionResume, label: T.sessionResume, icon: HealthGlyph.play) { model.toggleRest() }
                 : .init(text: T.sessionPause, label: T.sessionPause, icon: HealthGlyph.pause) { model.toggleRest() },
        ]
        // On its side it is in the dock, where it comes and goes without moving the other buttons (DEC-2413).
        if !low, let keep = model.restToKeep {
            let t = Fmt.clock(keep, pad: false)
            out.append(.init(text: T.sessionKeepRest(t), label: T.sessionKeepRest(t)) { model.keepRest() })
        }
        return out
    }

    @ViewBuilder private func panel(_ s: WorkoutSession, room: MfpTypingRoom) -> some View {
        if model.clock != nil, let e = s.current {
            clockPanel(e)
        } else if room.panel != .hidden, let r = s.rest, let e = s.current, let i = e.currentSetIndex {
            let target = setTarget(e.sets[i].value, e)
            let remaining = r.remaining(at: model.now)
            let held = r.isPaused && remaining > 0
            MfpRestTimer(title: remaining == 0 ? T.sessionRestDone : held ? T.sessionRestPaused : T.sessionRest, time: Fmt.clock(remaining, pad: true),
                         next: remaining > 0 ? T.sessionRestNext(i + 1, target) : T.healthJoinDot(T.healthSetN(i + 1), target),
                         progress: Double(remaining) / Double(max(r.totalSeconds, 1)), done: remaining == 0,
                         minus: .init(text: T.sessionMinusSeconds(15), label: T.sessionMinusSecondsLabel(15)) { model.adjustRest(by: -15) },
                         plus: .init(text: T.sessionPlusSeconds(15), label: T.sessionPlusSecondsLabel(15)) { model.adjustRest(by: 15) },
                         accessibilityText: remaining == 0 ? T.sessionRestDone : held ? T.sessionRestPausedAt(remaining) : T.sessionRestTimer(remaining),
                         oneLine: room.panel == .oneLine,
                         skip: .init(text: T.sessionSkipRestShort, label: T.sessionSkipRest) { model.skipRest() },
                         paused: held, actions: restActions(held), reader: $reader, strip: low)
        }
    }

    private enum DockAction { case start, clock, skipRest, addExercise, finish, nextExercise, startClock, logSet }

    private func dockAction(_ s: WorkoutSession, room: MfpTypingRoom) -> DockAction {
        if model.isPreview { return .start }
        if model.clock != nil { return .clock }
        // While a set is typed the action is to log it; the rest is skipped in its line.
        switch room.panel != .full && model.mainAction == .skipRest ? .logSet : model.mainAction {
        case .skipRest: return .skipRest
        case .addExercise: return .addExercise
        case .finish: return .finish
        case .nextExercise: return .nextExercise
        case .logSet: return s.current?.exercise.logType.hasDuration == true && field == nil && room.panel == .full ? .startClock : .logSet
        }
    }

    private func dock(_ s: WorkoutSession, regular: Bool, room: MfpTypingRoom) -> some View {
        // From 600 pt of width the button has 280 and stays at the end: iPad, and the phone on its side. Large text needs the whole line.
        let fixed = regular || (low && !largeText)
        return HStack(spacing: 10) {
            if fixed { Spacer(minLength: 0) }
            if low, room.panel == .full, s.rest != nil, model.clock == nil, let keep = model.restToKeep {
                let t = Fmt.clock(keep, pad: false)
                MfpButton(T.sessionKeepRest(t), variant: .text, fullWidth: false) { model.keepRest() }.mfpReader($reader, at: .rest)
            }
            Button { if s.current != nil { Task { await model.openSwap() } } } label: { MfpStrokeIcon(HealthGlyph.swap) }
                .buttonStyle(.mfpIcon(.outline, large: true))
                .disabled(model.isPreview)
                .accessibilityLabel(T.exercisesSwapTitle)
                .disabled(s.current?.isReplaced == true)
                .mfpReader($reader, at: .moved("swap"))
            Group {
                switch dockAction(s, room: room) {
                case .start: MfpButton(T.sessionStartWorkout, large: true) { Task { await model.startWorkout() } }
                case .clock: MfpButton(model.clock.map(SetClockText.action) ?? "", large: true) { model.nextOfClock() }
                case .skipRest: MfpButton(T.sessionSkipRest, variant: .secondary, large: true) { model.skipRest() }
                case .addExercise: MfpButton(T.workoutsAddExercise, large: true) { onLibrary(.addToSession) }
                case .finish: MfpButton(T.sessionFinish, large: true) { model.finish() }
                case .nextExercise: MfpButton(T.sessionNextExercise, large: true) { model.goToPending() }
                case .startClock:
                    MfpButton(s.current?.exercise.usesStopwatch == true ? T.sessionStartStopwatch : T.sessionStartCountdown, large: true) { startClock() }
                case .logSet: MfpButton(T.sessionLogSet, large: true) { logTyped() }
                }
            }
            .mfpReader($reader, at: .action)
            .frame(minWidth: fixed ? 280 : nil, maxWidth: fixed ? 280 : .infinity)
        }
        .padding(.horizontal, MfpSpace.s4).padding(.top, low ? 6 : 12).padding(.bottom, low ? 6 : 16)
        .background(MfpColor.bgApp)
        .overlay(alignment: .top) { if s.rest == nil || room.panel == .hidden, model.clock == nil { Rectangle().fill(MfpColor.borderDefault).frame(height: 1) } }
    }

    private func setTarget(_ v: LoggedSet, _ e: SessionExercise) -> String {
        if let d = v.durationSeconds { return Fmt.setTime(d) }
        let reps = v.reps.map(String.init) ?? "–"
        guard e.exercise.logType.hasLoad, let l = v.loadKg else { return reps }
        return T.healthSetWeightReps(Fmt.kg(l), reps)
    }

    // MARK: Folhas e diálogos

    @ViewBuilder private var sheets: some View {
        if let s = model.session, let e = model.sheetExercise ?? s.current {
            switch model.sheet {
            case .menu?: menu(e)
            case .history?: history(e)
            case .swap(let list)?: swap(e, list)
            case .add?: addSheet(e)
            case .note?: noteSheet
            case .rest?: restSheet(e)
            case .editSet?: editSetSheet(e)
            case .permission?: permission(e, s)
            case .conflict(let open)?: conflict(open, s)
            case nil: EmptyView()
            }
        } else if case .permission? = model.sheet, let s = model.session, let e = s.exercises.last {
            permission(e, s)
        }
    }

    /// "Iniciar treino" com a sessão de outro treino em andamento, como em TreinosPlano (RF-SAU-EXECUCAO-001 C04).
    private func conflict(_ open: WorkoutSession, _ s: WorkoutSession) -> some View {
        MfpDialog(T.workoutsConflictTitle, actions: [
            MfpDialogAction(T.workoutsDiscardAndStart, variant: .text) { Task { await model.discardAndStart() } },
            MfpDialogAction(T.workoutsContinueSession, variant: .primary) { Task { await model.continueOpen() } },
        ], onDismiss: { model.sheet = nil }) {
            MfpDialogBody(T.workoutsConflictBody(T.workoutsOngoingMeta(open.workoutName, open.exercises.filter { $0.doneCount > 0 }.count,
                                                                       open.exercises.count, Fmt.time(open.startedAt)), s.workoutName))
        }
    }

    private func menu(_ e: SessionExercise) -> some View {
        // Como o menu da etapa B (DEC-528, DEC-560): "Pular exercício" fica na tela e o treino se conclui pelo resumo,
        // a última página.
        MfpContainedSheet(e.exercise.name(Fmt.language), closeLabel: T.commonClose, onDismiss: { model.sheet = nil }) {
            VStack(spacing: MfpSpace.s2) {
                // Sem iniciar, nada muda o treino de hoje: fica só o histórico, como no Android.
                if !model.isPreview {
                    if !e.isReplaced {
                        HealthActionRow(glyph: HealthGlyph.swap, title: T.sessionSwapToday, meta: T.sessionSwapTodayHelp) { Task { await model.openSwap() } }
                    }
                    HealthActionRow(glyph: HealthGlyph.plus, title: T.sessionAddAfter) { model.openAdd() }
                    if model.inSuperset {
                        HealthActionRow(glyph: HealthGlyph.superset, title: T.workoutsUndoSuperset) { model.toggleSuperset() }
                    } else if model.canSupersetNext {
                        HealthActionRow(glyph: HealthGlyph.superset, title: T.sessionSupersetWithNext, meta: T.sessionSupersetHint) { model.toggleSuperset() }
                    }
                }
                HealthActionRow(glyph: HealthGlyph.chart, title: T.sessionViewHistory) { model.sheet = .history }
                HealthActionRow(glyph: HealthGlyph.sound, title: model.restSound ? T.sessionRestSoundOn : T.sessionRestSoundOff, meta: T.sessionRestSoundHint) { Task { await model.toggleRestSound() } }
            }
            // Alinhada ao cabeçalho da folha (20 pt), 7,5 abaixo dele como no protótipo (r12).
            .padding(.horizontal, MfpSpace.s5).padding(.top, 7.5)
        }
    }

    private func history(_ e: SessionExercise) -> some View {
        let times = e.history.sorted { $0.date < $1.date }
        // As 6 últimas vezes com 1RM, da mais antiga para a mais recente (a última à direita). Body weight has none.
        let points = times.compactMap { h in h.bestOneRepMax.map { (date: h.date, value: $0) } }.suffix(6)
        let values = points.map(\.value)
        let lo = values.min() ?? 0, hi = values.max() ?? 1
        let owner = model.session.map { guardian($0) ? memberName($0) ?? "" : T.healthYouLower } ?? T.healthYouLower
        return MfpContainedSheet(T.healthJoinDot(e.exercise.name(Fmt.language), owner), closeLabel: T.commonClose, onDismiss: { model.sheet = nil }) {
            // .mfp-sheet: 16 entre os blocos (o cabeçalho deixa 8; os outros 8 vêm aqui).
            VStack(alignment: .leading, spacing: MfpSpace.s4) {
                if let last = times.last {
                    Text(T.sessionHistoryLast(Fmt.dayMonth(last.date), lastSets(last, e.exercise), last.bestOneRepMax.map { Fmt.kg($0) } ?? "–"))
                        .font(MfpFont.sans(15, .body)).foregroundStyle(MfpColor.textSecondary).mfpLineHeight(1.5, size: 15)
                        .fixedSize(horizontal: false, vertical: true)
                }
                if !points.isEmpty {
                    VStack(spacing: 0) {
                        HStack(alignment: .bottom, spacing: 10) {
                            ForEach(Array(values.enumerated()), id: \.offset) { _, v in
                                UnevenRoundedRectangle(topLeadingRadius: 6, topTrailingRadius: 6).fill(MfpColor.moduleSaudeFg.opacity(0.85))
                                    .frame(height: 104 * (hi > lo ? 0.55 + (v - lo) / (hi - lo) * 0.31 : 0.86))
                            }
                        }
                        .frame(height: 104, alignment: .bottom).padding(.vertical, 8)  // .ex-chart: 120 com o respiro (border-box)
                        .overlay(alignment: .bottom) { Rectangle().fill(MfpColor.borderDefault).frame(height: 1) }
                        .accessibilityElement()
                        .accessibilityLabel(T.sessionHistoryChart(values.count, Fmt.list(values.map(Fmt.load)) + " " + Fmt.loadUnit))
                        HStack(spacing: 10) {
                            ForEach(Array(points.enumerated()), id: \.offset) { _, h in Text(Fmt.shortDate(h.date)).frame(maxWidth: .infinity) }
                        }
                        .font(MfpFont.sans(11, .caption2)).foregroundStyle(MfpColor.textSecondary).mfpLineHeight(1.2, size: 11)
                    }
                }
                MfpButton(T.sessionViewFullHistory, variant: .outline) { model.sheet = nil; onHistory(e.exercise.id) }
            }
            .padding(.top, MfpSpace.s2)
            .padding(.horizontal, MfpSpace.s5)
        }
    }

    private func lastSets(_ h: ExerciseHistoryEntry, _ e: Exercise) -> String {
        let loads = Set(h.sets.compactMap(\.loadKg))
        guard loads.count == 1, let load = loads.first else { return Fmt.setsInline(h.sets) }
        let text = T.healthSetWeightReps(Fmt.kg(load), Fmt.list(h.sets.map { $0.reps.map(String.init) ?? "–" }))
        return e.equipment == .dumbbellPair ? T.healthPerDumbbellValue(text) : text
    }

    /// Troca só de hoje (RF-SAU-EXECUCAO-005): os mesmos músculos primeiro e "Buscar outro exercício" (busca na folha).
    private func swap(_ e: SessionExercise, _ list: [Exercise]) -> some View {
        let original = e.swappedFrom ?? e.exercise
        let muscles = Fmt.list(original.primary.map { MuscleNames.name($0).lowercased(with: Fmt.locale) })
        return MfpContainedSheet(T.workoutsSwapSheetTitle(e.exercise.name(Fmt.language)), closeLabel: T.commonClose, maxHeightFraction: 0.9, searches: model.swapSearching, onDismiss: { model.sheet = nil; model.swapSearching = false }) {
            let tight = model.swapSearching && typingOnSide
            VStack(alignment: .leading, spacing: tight ? 6 : MfpSpace.s4) {
                if !tight {
                    Text(T.sessionSwapSheetHelp).font(MfpFont.sans(15, .body)).foregroundStyle(MfpColor.textSecondary)
                        .mfpLineHeight(1.5, size: 15).fixedSize(horizontal: false, vertical: true)
                }
                if model.swapSearching {
                    searchRow(tight) { model.sheet = nil; model.swapSearching = false }
                    foundList { x in Task { await model.swap(to: x) } }
                } else {
                    Text(T.exercisesSameMuscles(muscles).uppercased(with: Fmt.locale))
                        .font(MfpFont.sans(12, .caption, .bold)).tracking(0.96).foregroundStyle(MfpColor.textSecondary)
                    exerciseList(Array(list.prefix(3))) { x in Task { await model.swap(to: x) } }
                    MfpButton(T.workoutsSearchOther, variant: .outline, glyph: HealthGlyph.search) { model.searchForSwap() }
                }
            }
            .padding(.top, MfpSpace.s2)
            .padding(.horizontal, tight ? MfpSpace.s4 : MfpSpace.s5)
        }
    }

    /// "Adicionar exercício depois deste": a busca da biblioteca na folha; entra depois do atual, com 3 séries.
    private func addSheet(_ e: SessionExercise) -> some View {
        MfpContainedSheet(T.sessionAddAfter, closeLabel: T.commonClose, maxHeightFraction: 0.9, searches: true, onDismiss: { model.sheet = nil }) {
            VStack(alignment: .leading, spacing: typingOnSide ? 6 : MfpSpace.s4) {
                if !typingOnSide {
                    Text(T.sessionAddAfterHelp(e.exercise.name(Fmt.language))).font(MfpFont.sans(15, .body)).foregroundStyle(MfpColor.textSecondary)
                        .mfpLineHeight(1.5, size: 15).fixedSize(horizontal: false, vertical: true)
                }
                searchRow(typingOnSide) { model.sheet = nil }
                foundList { x in Task { await model.addAfterCurrent(x) } }
            }
            .padding(.top, MfpSpace.s2)
            .padding(.horizontal, typingOnSide ? MfpSpace.s4 : MfpSpace.s5)
        }
    }

    /// "Nota" do exercício (RF-SAU-EXECUCAO-006 C01), como no Android.
    private var noteSheet: some View {
        MfpContainedSheet(model.sheetExercise.map { T.healthJoinDot(T.healthNote, $0.exercise.name(Fmt.language)) } ?? T.healthNote,
                          closeLabel: T.commonClose, onDismiss: { model.sheet = nil }) {
            MfpField(T.healthNote, text: Binding(get: { model.noteText }, set: { model.noteText = $0 }), maxLength: SessionRules.noteMax,
                     onSubmit: { model.saveNote() })
                .padding(.horizontal, MfpSpace.s5).padding(.vertical, MfpSpace.s2)
        } actions: {
            MfpButton(T.commonSave, large: true) { model.saveNote() }.padding(.horizontal, MfpSpace.s5).padding(.top, MfpSpace.s2)
        }
    }

    /// "Descanso 1:30": o descanso das próximas séries do exercício, de 15 em 15 segundos (RF-SAU-EXECUCAO-004).
    private func restSheet(_ e: SessionExercise) -> some View {
        MfpContainedSheet(T.sessionRestChip(Fmt.clock(e.restSeconds)), closeLabel: T.commonClose, onDismiss: { model.sheet = nil }) {
            HStack(spacing: MfpSpace.s4) {
                MfpButton(T.sessionMinusSeconds(SessionRules.restStep), variant: .outline) { model.changeRest(by: -SessionRules.restStep) }.fixedSize()
                    .accessibilityLabel(T.sessionMinusSecondsLabel(SessionRules.restStep))
                Text(Fmt.clock(e.restSeconds)).font(MfpFont.sans(30, .largeTitle, .semibold)).monospacedDigit().foregroundStyle(MfpColor.textPrimary)
                MfpButton(T.sessionPlusSeconds(SessionRules.restStep), variant: .outline) { model.changeRest(by: SessionRules.restStep) }.fixedSize()
                    .accessibilityLabel(T.sessionPlusSecondsLabel(SessionRules.restStep))
            }
            .frame(maxWidth: .infinity).padding(.horizontal, MfpSpace.s5).padding(.vertical, MfpSpace.s2)
        } actions: {
            MfpButton(T.commonDone) { model.sheet = nil }.padding(.horizontal, MfpSpace.s5).padding(.top, MfpSpace.s2)
        }
    }

    /// Toque numa série já feita (RF-SAU-EXECUCAO-002 C07): os campos dela, como no Android.
    @ViewBuilder private func editSetSheet(_ e: SessionExercise) -> some View {
        if let x = model.setEdit {
            let time = e.exercise.logType.hasDuration
            MfpContainedSheet(T.healthJoinDot(e.exercise.name(Fmt.language), T.healthSetN(x.set + 1)), closeLabel: T.commonClose, onDismiss: { model.sheet = nil }) {
                HStack(alignment: .top, spacing: 12) {
                    if e.exercise.logType.hasLoad {
                        MfpField(T.healthJoinDot(T.healthWeightOfSet(x.set + 1), Fmt.loadUnit),
                                 text: Binding(get: { model.setEdit?.load ?? "" }, set: { model.setEdit?.load = $0 }), kind: .decimal, maxLength: 7,
                                 onSubmit: { model.saveSet() })
                    }
                    MfpField(time ? T.sessionTimeOfSet(x.set + 1) : T.healthRepsOfSet(x.set + 1),
                             text: Binding(get: { model.setEdit?.reps ?? "" }, set: { model.setEdit?.reps = $0 }),
                             kind: time ? .time : .integer, maxLength: time ? 7 : 4, onSubmit: { model.saveSet() })
                }
                .padding(.horizontal, MfpSpace.s5).padding(.vertical, MfpSpace.s2)
            } actions: {
                MfpButton(T.commonSave, large: true) { model.saveSet() }.disabled(model.editedSet == nil)
                    .padding(.horizontal, MfpSpace.s5).padding(.top, MfpSpace.s2)
            }
        }
    }

    /// The field and, typing with the phone on its side, the "Fechar" of the sheet beside it (SAU-P-56). Always in the row, or
    /// the field would be another one, without the focus, when "Fechar" comes in.
    private func searchRow(_ tight: Bool, close: @escaping () -> Void) -> some View {
        HStack(spacing: MfpSpace.s2) {
            if tight { MfpIconButton(T.commonClose, glyph: MfpGlyph.close, action: close) }
            searchField
        }
    }

    private var searchField: some View {
        MfpSearchField(T.exercisesSearchLabel, text: Binding(get: { model.query }, set: { model.query = $0; Task { await model.search() } }),
                       placeholder: T.exercisesSearchPlaceholder)
    }

    /// What the search of the sheet found or, without anything, only the words, with no "Criar exercício da família":
    /// creating here would take the person out of the workout (RN-SAU-EXECUCAO-006).
    @ViewBuilder private func foundList(pick: @escaping (Exercise) -> Void) -> some View {
        exerciseList(model.found, there: model.alreadyThere, pick: pick)
        if model.nothingFound {
            Text(T.exercisesEmptyTitle).font(MfpFont.sans(15, .body)).foregroundStyle(MfpColor.textPrimary)
                .mfpLineHeight(1.5, size: 15).fixedSize(horizontal: false, vertical: true)
                .onAppear { AccessibilityNotification.Announcement(T.exercisesEmptyTitle).post() }
        }
    }

    /// Uma busca com muitos resultados rola dentro da folha: o título e o campo de busca ficam sempre à vista. Poucos
    /// resultados ocupam só a altura deles, a não ser que não caibam (teclado aberto).
    @ViewBuilder private func exerciseList(_ list: [Exercise], there: Set<String> = [], pick: @escaping (Exercise) -> Void) -> some View {
        // The box is of the visible area, closed at the bottom while the rows roll inside it. Over 20 rows never fit a sheet.
        if list.count > 20 {
            ScrollView { LazyVStack(spacing: 0) { exerciseRows(list, there: there, pick: pick) } }.mfpDividedList()
        } else if !list.isEmpty {
            ViewThatFits(in: .vertical) {
                VStack(spacing: 0) { exerciseRows(list, there: there, pick: pick) }.mfpDividedList()
                ScrollView { VStack(spacing: 0) { exerciseRows(list, there: there, pick: pick) } }.mfpDividedList()
            }
        }
    }

    private func exerciseRows(_ list: [Exercise], there: Set<String>, pick: @escaping (Exercise) -> Void) -> some View {
        ForEach(Array(list.enumerated()), id: \.element.id) { i, x in
            let isThere = there.contains(x.id)
            let row = MfpListItem(x.name(Fmt.language), meta: isThere ? T.sessionAlreadyInWorkout : LibraryView.meta(x), divided: true,
                                  showsTrailing: x.isFamily && !isThere) {
                // `.ex-art` de 44 com o desenho de 40 do CSS da tela (r12).
                LibraryView.art(x, size: 44, icon: 40, radius: MfpRadius.lg, fg: MfpColor.moduleSaudeFg, bg: MfpColor.moduleSaudeBg,
                                lineWidth: 40 / 12)
            } trailing: {
                if x.isFamily { MfpBadge(T.exercisesFamilyBadge, module: .saude) }
            }
            .quiet(isThere)
            // The line between the rows takes its own point, as in the prototype.
            .padding(.bottom, i < list.count - 1 ? 1 : 0)
            .overlay(alignment: .bottom) { if i < list.count - 1 { Rectangle().fill(MfpColor.borderDefault).frame(height: 1) } }
            .contentShape(.rect)
            if isThere { AlreadyInWorkout { row } } else { Button { pick(x) } label: { row }.buttonStyle(.plain) }
        }
    }

    private func permission(_ e: SessionExercise, _ s: WorkoutSession) -> some View {
        let next = (e.currentSetIndex ?? 0) + 1
        return MfpContainedSheet(nil, onDismiss: { Task { await model.answerPermission(false) } }) {
            VStack(spacing: MfpSpace.s4) {
                MfpStrokeIcon(HealthGlyph.bell, size: 40).foregroundStyle(MfpColor.moduleSaudeFg)
                    .frame(width: 96, height: 96).background(MfpColor.moduleSaudeBg, in: .circle)
                MfpParagraph(T.sessionNotifyTitle, .serif, size: 20, style: .title3, lineHeight: 1.25, alignment: .center)
                    .accessibilityAddTraits(.isHeader)
                MfpParagraph(T.sessionNotifyBody(T.sessionRestDoneNotification(next, e.exercise.name(Fmt.language))), size: 15, lineHeight: 1.5,
                             color: MfpColor.textSecondary, alignment: .center)
                VStack(spacing: MfpSpace.s2) {
                    MfpButton(T.commonContinue) { Task { await model.answerPermission(true) } }
                    MfpButton(T.commonNotNow, variant: .text) { Task { await model.answerPermission(false) } }
                }
            }
            .padding(.horizontal, MfpSpace.s6).padding(.top, MfpSpace.s4)
        }
    }

    @ViewBuilder private var resumeDialog: some View {
        if let s = model.session {
            let cal = Fmt.calendar
            // Quando o treino começou: "hoje às 7:42", "ontem às 19:10" ou a data.
            let start = s.startedAt
            let when = cal.isDate(start, inSameDayAs: model.now) ? T.sessionTodayAt(Fmt.time(start))
                : cal.isDate(start, inSameDayAs: cal.date(byAdding: .day, value: -1, to: model.now) ?? model.now) ? T.sessionYesterdayAt(Fmt.time(start))
                : T.healthJoinDot(Fmt.dayMonth(start), Fmt.time(start))
            MfpDialog(T.sessionResumeTitle, actions: [
                MfpDialogAction(T.commonDiscard) {
                    model.resumeHandled = true
                    Task { await model.discard(); onDiscarded() }
                },
                MfpDialogAction(T.sessionFinishWithLogged, variant: .primary) { model.resumeHandled = true; model.finish() },
            ], onDismiss: { model.resumeHandled = true }) {
                MfpDialogBody(T.sessionResumeBody(s.workoutName, when, s.doneSets, s.totalSets))
            }
        }
    }
}

private enum MfpSetFieldText {
    static func empty(_ text: String) -> Bool { text.trimmingCharacters(in: .whitespaces).isEmpty }
}

/// Aumentar, manter ou diminuir a carga (RF-SAU-EXECUCAO-012): o que dizem as últimas sessões, e "Usar" para levar a
/// carga sugerida aos campos (`.ex-tip` do protótipo).
struct LoadTip: View {
    let suggestion: LoadSuggestion
    var onUse: (() -> Void)?

    private var title: String {
        let kg = Fmt.kg(suggestion.loadKg)
        return switch suggestion.change {
        case .raise: T.sessionSuggestRaise(kg)
        case .lower: T.sessionSuggestLower(kg)
        case .keep: T.sessionSuggestKeep(kg)
        }
    }

    private var why: String {
        switch suggestion.change {
        case .raise: T.sessionSuggestRaiseWhy(Fmt.kg(suggestion.currentKg))
        case .lower: T.sessionSuggestLowerWhy
        case .keep: suggestion.newLoad ? T.sessionSuggestKeepNewLoadWhy : T.sessionSuggestKeepWhy
        }
    }

    private var glyph: String {
        switch suggestion.change {
        case .raise: HealthGlyph.up
        case .lower: HealthGlyph.down
        case .keep: HealthGlyph.keep
        }
    }

    var body: some View {
        HStack(spacing: 10) {
            MfpStrokeIcon(glyph, size: 20)
            VStack(alignment: .leading, spacing: 0) {
                Text(title).font(MfpFont.sans(14, .subheadline, .bold))
                Text(why).font(MfpFont.sans(13, .footnote))
            }
            .frame(maxWidth: .infinity, alignment: .leading)
            .accessibilityElement(children: .combine)
            if let onUse {
                Button(T.sessionUseSuggestion, action: onUse)
                    .font(MfpFont.sans(13, .footnote, .bold))
                    .padding(.horizontal, 8).frame(minHeight: 44)
                    .accessibilityHint(title)
            }
        }
        .foregroundStyle(MfpColor.infoFg)
        .padding(.vertical, 10).padding(.horizontal, 12)
        .background(MfpColor.infoBg, in: .rect(cornerRadius: MfpRadius.md))
        .padding(.horizontal, MfpSpace.s4).padding(.vertical, MfpSpace.s2)
    }
}
