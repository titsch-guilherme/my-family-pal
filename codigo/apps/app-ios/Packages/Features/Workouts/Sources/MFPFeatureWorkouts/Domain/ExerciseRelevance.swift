import Foundation

/// Busca por relevância da biblioteca de exercícios (ADR-0076, RN-SAU-EXERCICIO-004). O mesmo algoritmo e os mesmos
/// pesos de `codigo/contratos/health/exercise-search.ts` e do app Android; os três são conferidos com
/// `exercise-search.reference.json`, para manterem a mesma ordem.
public enum ExerciseRelevance {
    enum Match { static let whole = 1.0, prefix = 0.3, typo = 0.2 }
    enum Field { static let first = 3.0, name = 1.0, synonym = 2.0 }
    /// Erro de digitação (uma letra a mais, a menos ou trocada) só em palavras digitadas com pelo menos estas letras.
    static let typoMinLength = 5
    static let exact = 100.0, used = 1.5, curated = 3.0

    /// Uma palavra pronta para comparar.
    typealias Term = [UInt16]

    /// Minúsculas, sem acentos, espaços simples.
    public static func normalize(_ text: String) -> String {
        var scalars = String.UnicodeScalarView()
        for u in text.decomposedStringWithCanonicalMapping.unicodeScalars where !isMark(u) { scalars.append(u) }
        return String(scalars).lowercased().split(whereSeparator: \.isWhitespace).joined(separator: " ")
    }

    private static func isMark(_ u: Unicode.Scalar) -> Bool {
        if u.isASCII { return false }
        switch u.properties.generalCategory {
        case .nonspacingMark, .spacingMark, .enclosingMark: return true
        default: return false
        }
    }

    private static func isWordScalar(_ u: Unicode.Scalar) -> Bool {
        switch u.properties.generalCategory {
        case .uppercaseLetter, .lowercaseLetter, .titlecaseLetter, .modifierLetter, .otherLetter,
             .decimalNumber, .letterNumber, .otherNumber: return true
        default: return false
        }
    }

    /// As palavras de um texto: sem acento, minúsculas, só letras e números, sem o plural simples ("Remadas" = "remada").
    public static func terms(_ text: String) -> [String] { words(normalize(text)).map { String(decoding: $0, as: UTF16.self) } }

    /// O texto já vem de `normalize`.
    static func words(_ normalized: String) -> [Term] {
        normalized.unicodeScalars.split { !isWordScalar($0) }.map { singular(Term(String($0).utf16)) }
    }

    private static func singular(_ w: Term) -> Term {
        let e = UInt16(UInt8(ascii: "e")), s = UInt16(UInt8(ascii: "s"))
        func ends(_ suffix: Term) -> Bool { w.suffix(suffix.count).elementsEqual(suffix) }
        if w.count > 4, ends([e, s]), !ends([s, e, s]) { return Term(w.dropLast(2)) }
        if w.count > 3, ends([s]), !ends([s, s]) { return Term(w.dropLast()) }
        return w
    }

    /// No máximo uma edição (inserir, apagar ou trocar uma letra) entre `a` e `b`.
    static func withinOneEdit(_ a: Term, _ b: Term) -> Bool {
        if a == b { return true }
        if abs(a.count - b.count) > 1 { return false }
        var i = 0, j = 0, edits = 0
        while i < a.count, j < b.count {
            if a[i] == b[j] { i += 1; j += 1; continue }
            edits += 1
            if edits > 1 { return false }
            if a.count > b.count { i += 1 } else if a.count < b.count { j += 1 } else { i += 1; j += 1 }
        }
        return edits + (a.count - i) + (b.count - j) <= 1
    }

    /// Quanto uma palavra digitada casa com uma palavra do exercício: inteira, começo, erro de digitação ou nada.
    static func wordMatch(_ typed: Term, _ word: Term) -> Double {
        if word == typed { return Match.whole }
        if word.starts(with: typed) { return Match.prefix }
        if typed.count >= typoMinLength, withinOneEdit(typed, word) || withinOneEdit(typed, Term(word.prefix(typed.count))) { return Match.typo }
        return 0
    }

    /// Pontos de um exercício; 0 quando uma palavra digitada não casa com nada (todas precisam casar).
    static func score(_ e: Exercise, typed: [Term], query: String, used isUsed: Bool, language: AppLanguage) -> Double {
        let name = normalize(e.name(language)), synonyms = e.synonyms(language).map(normalize)
        let nameWords = words(name), synonymWords = synonyms.flatMap(words)
        var score = 0.0
        for t in typed {
            var best = 0.0
            for (i, w) in nameWords.enumerated() { best = max(best, wordMatch(t, w) * (i == 0 ? Field.first : Field.name)) }
            for w in synonymWords { best = max(best, wordMatch(t, w) * Field.synonym) }
            if best == 0 { return 0 }
            score += best
        }
        if name == query || synonyms.contains(query) { score += exact }
        if isUsed { score *= used }
        if e.curated == true { score *= curated }
        return score
    }

    /// Os exercícios que casam com o texto, o melhor primeiro; empate pelo nome. Texto sem palavras devolve a lista como está.
    public static func rank(_ all: [Exercise], text: String, used: Set<String> = [], language: AppLanguage) -> [Exercise] {
        let query = normalize(text), typed = words(query)
        guard !typed.isEmpty else { return all }
        let locale = Locale(identifier: language == .ptBR ? "pt_BR" : "en_US")
        var found: [(exercise: Exercise, name: String, score: Double)] = []
        for e in all {
            let points = score(e, typed: typed, query: query, used: used.contains(e.id), language: language)
            if points > 0 { found.append((e, e.name(language), points)) }
        }
        found.sort { a, b in
            if a.score != b.score { return a.score > b.score }
            return a.name.compare(b.name, options: [], range: nil, locale: locale) == .orderedAscending
        }
        return found.map(\.exercise)
    }
}
