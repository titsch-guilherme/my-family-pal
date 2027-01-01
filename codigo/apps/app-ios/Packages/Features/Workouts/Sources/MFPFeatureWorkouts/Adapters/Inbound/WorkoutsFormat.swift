import Foundation
import MFPNavigation

/// Números, durações e frases curtas de Treinos, montados com o catálogo de textos (`T`).
enum Fmt {
    static var locale: Locale { Locale(identifier: T.portuguese ? "pt_BR" : "en_US") }
    static var language: AppLanguage { T.portuguese ? .ptBR : .enUS }
    /// Fuso das datas e horas mostradas (o do aparelho; as capturas fixam o dos dados de exemplo).
    nonisolated(unsafe) static var timeZone: TimeZone = .current
    static var calendar: Calendar { var c = Calendar(identifier: .gregorian); c.timeZone = timeZone; c.locale = locale; return c }

    /// "14", "19,5", "23,75" (sem zeros à direita; carga com duas casas, RN-SAU-EXECUCAO-004).
    static func number(_ v: Double) -> String {
        v.formatted(.number.precision(.fractionLength(0...2)).locale(locale))
    }

    /// "6.418" (milhar do idioma).
    static func integer(_ v: Double) -> String { Int(v.rounded()).formatted(.number.locale(locale)) }

    /// "14 kg", or "30,9 lb" for whoever uses lb: a load kept in kg, in the unit of whoever uses the app, also on another
    /// member's workout (RN-SAU-EXECUCAO-016).
    static func kg(_ v: Double) -> String { "\(number(shownLoad(v))) \(loadUnit)" }

    /// "kg" or "lb". A view that reads it redraws when the units change.
    static var loadUnit: String { inPounds ? T.healthUnitLb : T.healthUnitKg }

    static var inPounds: Bool { UnitsInUse.shared.units.trainingLoad == .lb }

    /// A load kept in kg, as the screen shows it: 61,23 kg → 135 (lb), DEC-647.
    static func shownLoad(_ kg: Double) -> Double { inPounds ? UnitConversion.shown(kg, .lb) : (kg * 100).rounded() / 100 }

    /// A load typed on the screen, as kept in kg with two decimals: 135 (lb) → 61,23.
    static func storedLoad(_ typed: Double) -> Double { inPounds ? UnitConversion.toSi(typed, .lb) : (typed * 100).rounded() / 100 }

    /// The number of a load in the unit in use, without the unit ("14", "30,9").
    static func load(_ kg: Double) -> String { number(shownLoad(kg)) }

    /// The same number for a field the person edits: without the thousands separator, which would be read back as a
    /// decimal point ("1,000" lb is not 1).
    static func loadField(_ kg: Double) -> String {
        shownLoad(kg).formatted(.number.precision(.fractionLength(0...2)).grouping(.never).locale(locale))
    }

    /// "1:30", "0:58"; com `pad`, "00:58".
    static func clock(_ seconds: Int, pad: Bool = false) -> String {
        let m = max(0, seconds) / 60, s = max(0, seconds) % 60
        return (pad ? String(format: "%02d", m) : "\(m)") + ":" + String(format: "%02d", s)
    }

    /// "0:18", "12:46", "1:05:00": the digits of the clock of a set.
    static func clockDigits(_ seconds: Int) -> String {
        seconds < 3600 ? clock(seconds) : "\(seconds / 3600):" + clock(seconds % 3600, pad: true)
    }

    /// The time of a set (RN-SAU-EXECUCAO-017): "45 s" below 1 min, "1:30", and "1:05:00" from 1 h.
    static func setTime(_ seconds: Int) -> String { seconds < 60 ? T.sessionSeconds(seconds) : clockDigits(seconds) }

    /// Seconds of a typed time: "45", "45 s", "1:30" or "1:05:00"; nil when it is not one from 1 s to 6 h.
    static func parseSetTime(_ text: String) -> Int? {
        var t = text.trimmingCharacters(in: .whitespaces).lowercased()
        if t.hasSuffix("s") { t = t.dropLast().trimmingCharacters(in: .whitespaces) }
        let parts = t.split(separator: ":", omittingEmptySubsequences: false).map(String.init)
        guard (1...3).contains(parts.count), parts.allSatisfy({ !$0.isEmpty && $0.count <= 5 && $0.allSatisfy { ("0"..."9").contains($0) } }) else { return nil }
        let n = parts.compactMap { Int($0) }
        // With a colon each part stays below 60 ("1:75" is a slip); without hours the minutes may go past it ("90:00").
        if n.count > 1, parts[n.count - 1].count != 2 || n[n.count - 1] > 59 { return nil }
        if n.count == 3, n[1] > 59 { return nil }
        let total = n.reduce(0) { $0 * 60 + $1 }
        return (1...SetTimerRules.maxSeconds).contains(total) ? total : nil
    }

    /// "1:30" (ou "90") em segundos; nil se não der para ler.
    static func seconds(_ text: String) -> Int? {
        let parts = text.trimmingCharacters(in: .whitespaces).split(separator: ":")
        if parts.count == 2, let m = Int(parts[0]), let s = Int(parts[1]), (0..<60).contains(s) { return m * 60 + s }
        return parts.count == 1 ? Int(parts[0]) : nil
    }

    /// "1 h 05", "58 min", "1 h".
    static func duration(minutes: Int) -> String {
        if minutes < 60 { return T.healthDurationMinutes(minutes) }
        let h = minutes / 60, m = minutes % 60
        return m == 0 ? T.healthDurationHours(h) : T.healthDurationHoursMinutes(h, String(format: "%02d", m))
    }

    /// "7:42".
    static func time(_ date: Date) -> String {
        var f = Date.FormatStyle(date: .omitted, time: .shortened).locale(locale)
        f.timeZone = timeZone
        return date.formatted(f)
    }

    /// The short date of a date field: "8 dez 2026" (en: "Dec 8, 2026"), without the prepositions and the period of pt-BR.
    static func fieldDate(_ date: Date) -> String {
        let f = DateFormatter()
        f.locale = locale
        f.timeZone = timeZone
        f.dateFormat = DateFormatter.dateFormat(fromTemplate: "dMMMy", options: 0, locale: locale)
        return f.string(from: date).replacingOccurrences(of: " de ", with: " ").replacingOccurrences(of: ".", with: "")
    }

    /// "2 de dezembro".
    static func dayMonth(_ date: Date) -> String {
        var f = Date.FormatStyle(date: .omitted, time: .omitted).day().month(.wide).locale(locale)
        f.timeZone = timeZone
        return date.formatted(f)
    }

    /// "terça-feira, 8 de dezembro": a data longa do formatador do idioma (decisão 3 da r11), sem texto no catálogo.
    static func weekdayDayMonth(_ date: Date) -> String {
        var f = Date.FormatStyle(date: .omitted, time: .omitted).weekday(.wide).day().month(.wide).locale(locale)
        f.timeZone = timeZone
        return date.formatted(f)
    }

    /// "15 de dez.".
    static func mediumDate(_ date: Date) -> String {
        var f = Date.FormatStyle(date: .omitted, time: .omitted).day().month(.abbreviated).locale(locale)
        f.timeZone = timeZone
        return date.formatted(f)
    }

    /// "2/12".
    static func shortDate(_ date: Date) -> String {
        let c = calendar.dateComponents([.day, .month], from: date)
        return T.portuguese ? "\(c.day ?? 0)/\(c.month ?? 0)" : "\(c.month ?? 0)/\(c.day ?? 0)"
    }

    /// "14 × 12 · 14 × 12 · 14 × 10" (sem unidade).
    static func setsInline(_ sets: [LoggedSet]) -> String {
        sets.map { s in
            if let d = s.durationSeconds { return setTime(d) }
            if let l = s.loadKg { return T.healthSetWeightReps(load(l), s.reps.map(String.init) ?? "–") }
            return s.reps.map(String.init) ?? "–"
        }.joined(separator: " · ")
    }

    /// "Peito, ombros e tríceps".
    static func list(_ items: [String]) -> String {
        guard items.count > 1 else { return items.first ?? "" }
        return T.healthJoinAnd(items.dropLast().joined(separator: ", "), items.last!)
    }

    static func capitalizedFirst(_ s: String) -> String { s.prefix(1).uppercased() + s.dropFirst() }

    static func sets(_ n: Int) -> String { n == 1 ? T.healthCountSetsOne(n) : T.healthCountSets(n) }
    static func exercises(_ n: Int) -> String { n == 1 ? T.workoutsCountExercisesOne(n) : T.workoutsCountExercises(n) }
    /// "Seg", "Qua" (abreviação do dia da semana no idioma do app, sem o ponto).
    static func weekdayShort(_ d: Weekday) -> String {
        let s = calendar.shortStandaloneWeekdaySymbols[calendarIndex(d)].replacingOccurrences(of: ".", with: "")
        return s.prefix(1).uppercased(with: locale) + s.dropFirst()
    }
    /// "Terça", "Tuesday" (o nome do dia sem "-feira").
    static func weekdayLong(_ d: Weekday) -> String {
        let s = calendar.standaloneWeekdaySymbols[calendarIndex(d)].replacingOccurrences(of: "-feira", with: "")
        return s.prefix(1).uppercased(with: locale) + s.dropFirst()
    }
    /// Índice de `Calendar.weekdaySymbols` (0 = domingo).
    private static func calendarIndex(_ d: Weekday) -> Int { [Weekday.sun, .mon, .tue, .wed, .thu, .fri, .sat].firstIndex(of: d) ?? 0 }

    static func workouts(_ n: Int) -> String { n == 1 ? T.workoutsCountWorkoutsOne(n) : T.workoutsCountWorkouts(n) }
    static func rests(_ n: Int) -> String { n == 1 ? T.workoutsCountRestsOne(n) : T.workoutsCountRests(n) }

    /// "Ciclo de 8 dias · 6 treinos, 2 folgas"; "Ciclo de 1 dia" with a single position (DIV-224).
    static func cycle(_ days: Int, _ workouts: String, _ rests: String) -> String {
        days == 1 ? T.workoutsCycleSummaryOne(days, workouts, rests) : T.workoutsCycleSummary(days, workouts, rests)
    }

    /// What is left of the cycle without one of its days: "O ciclo fica com 7 dias…", "…com 1 dia…" (DIV-224).
    static func cycleLeft(_ days: Int) -> String {
        days == 1 ? T.workoutsRemoveFromPlanCycleBodyOne(days) : T.workoutsRemoveFromPlanCycleBody(days)
    }

    /// "2 de nov." and "Nov 2".
    static func dayMonthShort(_ date: Date) -> String {
        var f = Date.FormatStyle(date: .omitted, time: .omitted).day().month(.abbreviated).locale(locale)
        f.timeZone = timeZone
        return date.formatted(f)
    }

    /// "há 5 dias", "ontem", "hoje".
    static func lastDone(_ date: Date?, now: Date) -> String? {
        guard let date else { return nil }
        let cal = calendar
        let days = cal.dateComponents([.day], from: cal.startOfDay(for: date), to: cal.startOfDay(for: now)).day ?? 0
        switch days {
        case ..<1: return T.workoutsLastDoneToday
        case 1: return T.workoutsLastDoneYesterday
        default: return T.workoutsLastDoneDaysAgo(days)
        }
    }

    /// Nome da região muscular, pelo catálogo de exercícios (ART-EXERCICIOS) ou pelos filtros da biblioteca.
    static func region(_ r: MuscleRegion) -> String {
        switch r {
        case .legs: T.exercisesFilterLegs
        case .arms: T.exercisesFilterArms
        case .back: MuscleNames.name(.back)
        case .chest: MuscleNames.name(.chest)
        case .shoulders: MuscleNames.name(.shoulders)
        case .biceps: MuscleNames.name(.biceps)
        case .triceps: MuscleNames.name(.triceps)
        case .glutes: MuscleNames.name(.glutes)
        case .abs: MuscleNames.name(.abs)
        case .fullBody: MuscleNames.name(.fullBody)
        case .cardio: MuscleNames.name(.cardio)
        }
    }

    /// "Costas e bíceps".
    static func focus(_ items: [WorkoutItem]) -> String {
        let names = WorkoutRules.focus(items).enumerated().map { i, r in i == 0 ? region(r) : region(r).lowercased(with: locale) }
        return list(names)
    }

    /// Alvo curto do exercício (RN-SAU-TREINO-011): "3 × 12 · 150 kg", "4 × 10, 8, 8, 6 · 60 a 80 kg", "3 × 15", "4 × 45 s"; com
    /// cronômetro, "1 × 20:00" (RF-SAU-TREINO-019).
    static func target(_ sets: [SetTarget], stopwatch: Bool = false) -> String {
        guard !sets.isEmpty else { return "" }
        let values = sets.map { s in s.durationSeconds.map { stopwatch ? clockDigits($0) : T.sessionSeconds($0) } ?? s.reps.map(String.init) ?? "–" }
        let reps = Set(values).count == 1 ? values[0] : values.joined(separator: ", ")
        let loads = sets.compactMap(\.loadKg)
        guard let lo = loads.min(), let hi = loads.max() else { return T.workoutsTargetShort("\(sets.count)", reps) }
        let weight = lo == hi ? kg(lo) : T.workoutsWeightRange(Int(shownLoad(lo).rounded()), Int(shownLoad(hi).rounded()), loadUnit)
        return T.workoutsTargetShortWeight("\(sets.count)", reps, weight)
    }
}

/// "Como registrar": the type of record and, by time, how it is counted (RN-SAU-EXERCICIO-010).
public enum LogChoice: CaseIterable, Hashable, Sendable {
    case weightReps, reps, countdown, stopwatch, distance

    init(_ e: Exercise) {
        self = switch e.logType {
        case .weightReps: .weightReps
        case .reps: .reps
        case .duration: e.usesStopwatch ? .stopwatch : .countdown
        case .distanceDuration: .distance
        }
    }

    var logType: LogType {
        switch self {
        case .weightReps: .weightReps
        case .reps: .reps
        case .countdown, .stopwatch: .duration
        case .distance: .distanceDuration
        }
    }

    /// nil outside time.
    var usesStopwatch: Bool? { logType.hasDuration ? self != .countdown : nil }

    var name: String {
        switch self {
        case .weightReps, .reps: MuscleNames.name(logType)
        case .countdown: T.exercisesLogTypeCountdown
        case .stopwatch: T.exercisesLogTypeStopwatch
        case .distance: T.exercisesLogTypeDistance
        }
    }

    /// What the choice means, under the field (the times only).
    var hint: String? {
        switch self {
        case .countdown: T.exercisesLogTypeCountdownHint
        case .stopwatch: T.exercisesLogTypeStopwatchHint
        default: nil
        }
    }
}

/// Nomes dos grupos musculares, equipamentos e tipos de registro (ART-EXERCICIOS, gerado em BaseExerciseCatalog).
enum MuscleNames {
    static func name(_ g: MuscleGroup) -> String { BaseExerciseCatalog.muscleNames[g]?(Fmt.language) ?? g.rawValue }
    static func name(_ e: Equipment) -> String { BaseExerciseCatalog.equipmentNames[e]?(Fmt.language) ?? e.rawValue }
    static func name(_ l: LogType) -> String { BaseExerciseCatalog.logTypeNames[l]?(Fmt.language) ?? l.rawValue }
}
