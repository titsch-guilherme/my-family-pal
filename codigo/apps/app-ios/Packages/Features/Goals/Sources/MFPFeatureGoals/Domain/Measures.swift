import Foundation

// Catálogo de medidas (`01-requisitos-funcionais/_artefatos/catalogo-de-medidas`, ART-MEDIDAS), avaliação corporal
// (RN-SAU-PROGRESSO-009) e gordura estimada pelas dobras (RN-SAU-PROGRESSO-010). O JSON do catálogo vai no pacote
// como recurso, igual ao artefato (um teste confere que são o mesmo arquivo).

public struct Measure: Equatable, Sendable, Identifiable {
    public enum Group: String, Sendable, Equatable { case bodyWeight = "body_weight", bodyComposition = "body_composition", circumference, skinfold }
    public let id: String
    public let group: Group
    /// Símbolo da unidade (`kg`, `cm`, `mm`, `%`).
    public let unit: String
    public let namePt: String, nameEn: String
    public let howToPt: String, howToEn: String
    public let side: String?
    public let active: Bool

    public func name(portuguese: Bool) -> String { portuguese ? namePt : nameEn }
    public func howTo(portuguese: Bool) -> String { portuguese ? howToPt : howToEn }

    /// Faixa aceita na avaliação (RN-SAU-PROGRESSO-009): dobras de 2 a 80 mm, circunferências de 10 a 250 cm.
    public var range: ClosedRange<Double>? {
        switch group {
        case .skinfold: 2...80
        case .circumference: 10...250
        default: nil
        }
    }
}

public struct AssessmentProtocol: Equatable, Sendable, Identifiable {
    public let id: String
    public let namePt: String, nameEn: String
    /// `male`, `female` ou `any`.
    public let sex: String
    public let measures: [String]
    public func name(portuguese: Bool) -> String { portuguese ? namePt : nameEn }
    public var isSkinfold: Bool { id.hasPrefix("jackson-pollock") }
}

public struct MeasureCatalog: Equatable, Sendable {
    public static let bodyWeight = "body-weight"
    public static let bodyFat = "body-fat-percentage"
    public static let jp3Male = "jackson-pollock-3-male"
    public static let jp3Female = "jackson-pollock-3-female"
    public static let jp7 = "jackson-pollock-7"
    public static let circumferencesFull = "circumferences-full"

    public let measures: [Measure]
    public let protocols: [AssessmentProtocol]
    /// Nome de cada grupo (pt-BR, en-US).
    public var groupNames: [Measure.Group: (pt: String, en: String)] = [:]

    public init(measures: [Measure], protocols: [AssessmentProtocol], groupNames: [Measure.Group: (pt: String, en: String)] = [:]) {
        self.measures = measures; self.protocols = protocols; self.groupNames = groupNames
    }

    public static func == (a: MeasureCatalog, b: MeasureCatalog) -> Bool { a.measures == b.measures && a.protocols == b.protocols }

    public func groupName(_ g: Measure.Group, portuguese: Bool) -> String {
        groupNames[g].map { portuguese ? $0.pt : $0.en } ?? g.rawValue
    }

    public func measure(_ id: String) -> Measure? { measures.first { $0.id == id } }
    public func `protocol`(_ id: String) -> AssessmentProtocol? { protocols.first { $0.id == id } }
    public func measures(in group: Measure.Group) -> [Measure] { measures.filter { $0.group == group && $0.active } }

    /// O catálogo do pacote (recurso `catalogo-de-medidas.json`).
    public static let bundled: MeasureCatalog = {
        guard let url = Bundle.module.url(forResource: "catalogo-de-medidas", withExtension: "json"),
              let data = try? Data(contentsOf: url), let catalog = try? decode(data) else { return MeasureCatalog(measures: [], protocols: []) }
        return catalog
    }()

    public static func decode(_ data: Data) throws -> MeasureCatalog {
        struct Loc: Decodable { let pt: String; let en: String
            enum CodingKeys: String, CodingKey { case pt = "pt-BR", en = "en-US" } }
        struct Unit: Decodable { let id: String; let symbol: String }
        struct M: Decodable { let id: String; let group: String; let unit: String; let name: Loc; let howTo: Loc?; let side: String?; let status: String? }
        struct P: Decodable { let id: String; let name: Loc; let sex: String; let measures: [String] }
        struct G: Decodable { let id: String; let name: Loc }
        struct Root: Decodable { let groups: [G]; let units: [Unit]; let measures: [M]; let protocols: [P] }
        let root = try JSONDecoder().decode(Root.self, from: data)
        let symbol = Dictionary(uniqueKeysWithValues: root.units.map { ($0.id, $0.symbol) })
        return MeasureCatalog(
            measures: root.measures.map {
                Measure(id: $0.id, group: Measure.Group(rawValue: $0.group) ?? .circumference, unit: symbol[$0.unit] ?? $0.unit,
                        namePt: $0.name.pt, nameEn: $0.name.en, howToPt: $0.howTo?.pt ?? "", howToEn: $0.howTo?.en ?? "",
                        side: $0.side, active: ($0.status ?? "active") == "active")
            },
            protocols: root.protocols.map { AssessmentProtocol(id: $0.id, namePt: $0.name.pt, nameEn: $0.name.en, sex: $0.sex, measures: $0.measures) },
            groupNames: Dictionary(uniqueKeysWithValues: root.groups.compactMap { g in Measure.Group(rawValue: g.id).map { ($0, (g.name.pt, g.name.en)) } }))
    }
}

// MARK: - Avaliação corporal

/// Avaliação salva: as medidas da mesma data (cada uma é um registro de progresso) e a gordura estimada.
public struct BodyAssessment: Equatable, Sendable, Identifiable {
    public let assessmentId: String
    public let memberId: String
    /// `nil` = avaliação livre.
    public let protocolId: String?
    public let date: Day
    /// Registros da avaliação, na ordem salva, quando conhecidos (o salvar devolve; QRY-ListBodyAssessments não traz).
    public let entryIds: [String]
    /// Medidas registradas que ainda existem, sem a gordura estimada (QRY-ListBodyAssessments).
    public let measureCount: Int
    public let estimatedBodyFat: Double?
    public var id: String { assessmentId }
    public init(assessmentId: String, memberId: String, protocolId: String?, date: Day, entryIds: [String], measureCount: Int? = nil,
                estimatedBodyFat: Double?) {
        self.assessmentId = assessmentId; self.memberId = memberId; self.protocolId = protocolId; self.date = date
        self.entryIds = entryIds; self.measureCount = measureCount ?? entryIds.count - (estimatedBodyFat == nil ? 0 : 1)
        self.estimatedBodyFat = estimatedBodyFat
    }
}

/// Avaliação a salvar (CMD-RecordBodyAssessment). `values` em mm ou cm, como o catálogo.
public struct AssessmentDraft: Equatable, Sendable {
    public var memberId: String
    public var protocolId: String?
    public var date: Day
    public var values: [String: Double]
    /// Sexo e idade só para a conta (RF-SAU-PROGRESSO-008 C02), quando o perfil não tem.
    public var sex: Sex?
    public var ageYears: Int?
    public init(memberId: String, protocolId: String?, date: Day, values: [String: Double], sex: Sex? = nil, ageYears: Int? = nil) {
        self.memberId = memberId; self.protocolId = protocolId; self.date = date; self.values = values; self.sex = sex; self.ageYears = ageYears
    }
}

/// Problema de uma avaliação, para a tela apontar a medida.
public enum AssessmentIssue: Equatable, Sendable {
    /// Medida do protocolo em branco (RF-SAU-PROGRESSO-007 C04): oferece salvar como avaliação livre.
    case missing(String)
    /// Fora da faixa do catálogo (C05).
    case outOfRange(String, ClosedRange<Double>)
    case invalid(String)
    case empty
    case futureDate
}

public enum AssessmentRules {
    public static let maxMeasures = 25

    /// Problemas da avaliação, na ordem das medidas do protocolo (ou do catálogo, na livre).
    public static func issues(_ draft: AssessmentDraft, catalog: MeasureCatalog, today: Day) -> [AssessmentIssue] {
        var out: [AssessmentIssue] = []
        if draft.date > today { out.append(.futureDate) }
        let required = draft.protocolId.flatMap { catalog.protocol($0)?.measures } ?? []
        for id in required where draft.values[id] == nil { out.append(.missing(id)) }
        let ordered = (required + catalog.measures.map(\.id).filter { !required.contains($0) }).filter { draft.values[$0] != nil }
        for id in ordered {
            let v = draft.values[id]!
            guard let m = catalog.measure(id), GoalRules.isValidValue(v) else { out.append(.invalid(id)); continue }
            if let r = m.range, !r.contains(v) { out.append(.outOfRange(id, r)) }
        }
        if draft.values.isEmpty { out.append(.empty) }
        return out
    }

    /// Pede sexo e idade antes de salvar (C02): protocolo de dobras, adulto, perfil sem os dois e ainda não informados.
    public static func needsEstimateInputs(_ draft: AssessmentDraft, member: HealthMember) -> Bool {
        guard draft.protocolId.map({ $0.hasPrefix("jackson-pollock") }) == true, member.kind == .adult else { return false }
        return (member.sex ?? draft.sex) == nil || (member.birthDate == nil && draft.ageYears == nil)
    }

    /// Gordura estimada da avaliação, ou `nil` (dependente, avaliação sem dobras, sem sexo ou idade; RN-SAU-PROGRESSO-010).
    public static func estimate(_ draft: AssessmentDraft, member: HealthMember, catalog: MeasureCatalog, today: Day) -> Double? {
        guard member.kind == .adult, let pid = draft.protocolId, let p = catalog.protocol(pid), p.isSkinfold else { return nil }
        guard let sex = member.sex ?? draft.sex else { return nil }
        guard let age = member.birthDate.map({ $0.years(until: today) }) ?? draft.ageYears, age >= 18 else { return nil }
        let values = p.measures.compactMap { draft.values[$0] }
        guard values.count == p.measures.count else { return nil }
        return BodyFat.estimate(protocolId: pid, sex: sex, age: age, sum: values.reduce(0, +))
    }
}

/// Equações de Jackson e Pollock (densidade) e de Siri (gordura), arredondadas a 0,1% (RN-SAU-PROGRESSO-010).
public enum BodyFat {
    public static func density(protocolId: String, sex: Sex, age: Int, sum s: Double) -> Double? {
        let a = Double(age)
        switch (protocolId, sex) {
        // As 3 dobras de cada sexo têm a equação do próprio protocolo; as 7 dobras usam o sexo informado.
        case (MeasureCatalog.jp3Male, _): return 1.10938 - 0.0008267 * s + 0.0000016 * s * s - 0.0002574 * a
        case (MeasureCatalog.jp3Female, _): return 1.0994921 - 0.0009929 * s + 0.0000023 * s * s - 0.0001392 * a
        case (MeasureCatalog.jp7, .male): return 1.112 - 0.00043499 * s + 0.00000055 * s * s - 0.00028826 * a
        case (MeasureCatalog.jp7, .female): return 1.097 - 0.00046971 * s + 0.00000056 * s * s - 0.00012828 * a
        default: return nil
        }
    }

    public static func siri(_ density: Double) -> Double { 495 / density - 450 }

    public static func estimate(protocolId: String, sex: Sex, age: Int, sum: Double) -> Double? {
        guard let d = density(protocolId: protocolId, sex: sex, age: age, sum: sum) else { return nil }
        return (siri(d) * 10).rounded() / 10
    }
}
