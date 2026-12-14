// Machine translation en-US -> pt-BR with Apple's on-device Translation framework (macOS 26+, language pack
// installed). Reads a JSON array of strings on stdin and writes a JSON object {source: translation} on stdout.
// Used by gerar.ts for texts not yet in traducoes.pt-BR.json (PQ-355: marked `translation: machine` in the catalog).
import Foundation
import Translation

@main struct Traduzir {
  static func main() async throws {
    let input = FileHandle.standardInput.readDataToEndOfFile()
    let texts = try JSONDecoder().decode([String].self, from: input)
    let session = TranslationSession(installedSource: Locale.Language(identifier: "en"), target: Locale.Language(identifier: "pt-BR"))
    var out: [String: String] = [:]
    for chunk in stride(from: 0, to: texts.count, by: 50).map({ Array(texts[$0..<min($0 + 50, texts.count)]) }) {
      let requests = chunk.enumerated().map { TranslationSession.Request(sourceText: $0.element, clientIdentifier: String($0.offset)) }
      for r in try await session.translations(from: requests) {
        if let i = r.clientIdentifier.flatMap(Int.init) { out[chunk[i]] = r.targetText }
      }
    }
    let encoder = JSONEncoder()
    encoder.outputFormatting = [.sortedKeys, .withoutEscapingSlashes]
    FileHandle.standardOutput.write(try encoder.encode(out))
  }
}
