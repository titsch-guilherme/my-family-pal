// Dados do catálogo base de exercícios (01-requisitos-funcionais/_artefatos/catalogo-de-exercicios, ART-EXERCICIOS),
// lidos do arquivo do catálogo empacotado no pacote. Nomes e passos em pt-BR e en-US.
// Adjustments for the sample data of the approved prototypes live in FakeWorkoutsGateway (MFPFeatureWorkoutsFakes; see the module 03 report).
import Foundation

public enum BaseExerciseCatalog {
    static let muscleNames: [MuscleGroup: Localized<String>] = [
        .chest: .init(pt: "Peito", en: "Chest"),
        .back: .init(pt: "Costas", en: "Back"),
        .shoulders: .init(pt: "Ombros", en: "Shoulders"),
        .biceps: .init(pt: "Bíceps", en: "Biceps"),
        .triceps: .init(pt: "Tríceps", en: "Triceps"),
        .forearms: .init(pt: "Antebraços", en: "Forearms"),
        .abs: .init(pt: "Abdômen", en: "Abs"),
        .lowerBack: .init(pt: "Lombar", en: "Lower back"),
        .glutes: .init(pt: "Glúteos", en: "Glutes"),
        .quadriceps: .init(pt: "Quadríceps", en: "Quadriceps"),
        .hamstrings: .init(pt: "Posteriores de coxa", en: "Hamstrings"),
        .calves: .init(pt: "Panturrilhas", en: "Calves"),
        .fullBody: .init(pt: "Corpo todo", en: "Full body"),
        .cardio: .init(pt: "Cardio", en: "Cardio"),
    ]
    static let equipmentNames: [Equipment: Localized<String>] = [
        .barbell: .init(pt: "Barra", en: "Barbell"),
        .dumbbellPair: .init(pt: "Halteres em par", en: "Dumbbells (pair)"),
        .dumbbellSingle: .init(pt: "Halter único", en: "Single dumbbell"),
        .machine: .init(pt: "Máquina", en: "Machine"),
        .cable: .init(pt: "Cabo", en: "Cable"),
        .kettlebell: .init(pt: "Kettlebell", en: "Kettlebell"),
        .band: .init(pt: "Elástico", en: "Resistance band"),
        .bodyweight: .init(pt: "Peso corporal", en: "Bodyweight"),
        .other: .init(pt: "Outro", en: "Other"),
    ]
    static let logTypeNames: [LogType: Localized<String>] = [
        .weightReps: .init(pt: "Carga e repetições", en: "Weight and reps"),
        .reps: .init(pt: "Só repetições", en: "Reps only"),
        .duration: .init(pt: "Duração", en: "Duration"),
        .distanceDuration: .init(pt: "Distância e duração", en: "Distance and duration"),
    ]

    /// The base exercises (ART-EXERCICIOS), read from the catalog file bundled with the package
    /// (`Resources/exercise-catalog.json`, the same file as `01-requisitos-funcionais/_artefatos/catalogo-de-exercicios`,
    /// generated from the free-exercise-db by `codigo/ferramentas-de-carga/exercicios`, ADR-0074 item 7).
    public static let all: [Exercise] = {
        guard let url = Bundle.module.url(forResource: "exercise-catalog", withExtension: "json"),
              let data = try? Data(contentsOf: url),
              let exercises = try? parse(data) else {
            assertionFailure("exercise-catalog.json missing or invalid")
            return []
        }
        return exercises
    }()

    static let byId: [String: Exercise] = Dictionary(all.map { ($0.id, $0) }) { first, _ in first }

    /// Ids of the unilateral base exercises (`perSide` in ART-EXERCICIOS): the library row ends with "por lado".
    public static let perSide: Set<String> = {
        guard let url = Bundle.module.url(forResource: "exercise-catalog", withExtension: "json"),
              let data = try? Data(contentsOf: url),
              let file = try? JSONDecoder().decode(CatalogFile.self, from: data) else { return [] }
        return Set(file.exercises.filter { $0.perSide == true }.map(\.id))
    }()

    static func parse(_ data: Data) throws -> [Exercise] {
        let file = try JSONDecoder().decode(CatalogFile.self, from: data)
        return file.exercises.compactMap { e in
            guard let equipment = Equipment(rawValue: e.equipment), let logType = LogType(rawValue: e.logType) else { return nil }
            return Exercise(id: e.id, names: .init(pt: e.name["pt-BR"] ?? "", en: e.name["en-US"] ?? ""),
                            synonyms: .init(pt: e.synonyms["pt-BR"] ?? [], en: e.synonyms["en-US"] ?? []),
                            primary: e.primaryMuscles.compactMap(MuscleGroup.init(rawValue:)),
                            secondary: e.secondaryMuscles.compactMap(MuscleGroup.init(rawValue:)),
                            equipment: equipment, logType: logType, origin: .base, active: e.status == "active",
                            steps: .init(pt: e.steps["pt-BR"] ?? [], en: e.steps["en-US"] ?? []),
                            curated: e.source == nil, stopwatch: e.timerMode == "stopwatch" || logType == .distanceDuration)
        }
    }

    private struct CatalogFile: Decodable {
        struct Item: Decodable {
            let id: String, status: String, equipment: String, logType: String
            /// Where an imported exercise comes from; the curated ones have none.
            let source: String?
            /// Unilateral: shows "por lado" (FB-EXR-03).
            let perSide: Bool?
            /// By duration: `stopwatch` counts up; without it, a countdown.
            let timerMode: String?
            let name: [String: String]
            let synonyms: [String: [String]], steps: [String: [String]]
            let primaryMuscles: [String], secondaryMuscles: [String]
        }
        let exercises: [Item]
    }
}
