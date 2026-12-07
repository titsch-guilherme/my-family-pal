import Foundation

/// Erro de domínio genérico, independente de transporte.
public enum DomainFailure: Error, Equatable, Sendable {
    case unauthorized
    case forbidden
    case notFound
    case conflict
    case unavailable
    case unknown
}

/// Relógio abstraído para testes determinísticos.
public protocol MFPClock: Sendable { var now: Date { get } }

public struct SystemClock: MFPClock {
    public init() {}
    public var now: Date { Date() }
}

/// Gerador de identificadores abstraído (UUID, bytes aleatórios) para testes.
public protocol IDGenerator: Sendable {
    func uuid() -> String
    func randomHex(byteCount: Int) -> String
}

public struct SystemIDGenerator: IDGenerator {
    public init() {}
    public func uuid() -> String { UUID().uuidString.lowercased() }
    public func randomHex(byteCount: Int) -> String {
        var generator = SystemRandomNumberGenerator()
        return (0..<byteCount).map { _ in
            let byte = UInt8.random(in: .min ... .max, using: &generator)
            return (byte < 16 ? "0" : "") + String(byte, radix: 16)
        }.joined()
    }
}
