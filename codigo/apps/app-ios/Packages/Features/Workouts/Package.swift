// swift-tools-version: 6.2
// Feature `Workouts`: depende SÓ de Core. Nunca declare dependência de outra feature.
import PackageDescription

let package = Package(
    name: "MFPFeatureWorkouts",
    platforms: [.iOS(.v26), .macOS(.v26)],
    products: [
        .library(name: "MFPFeatureWorkouts", targets: ["MFPFeatureWorkouts"]),
        // Simulated code (ADR-0051): only the MyFamilyPalMock app and the tests link this product.
        .library(name: "MFPFeatureWorkoutsFakes", targets: ["MFPFeatureWorkoutsFakes"]),
    ],
    dependencies: [
        .package(path: "../../Core"),
        // Só nos testes: capturas de tela nativas da auditoria de desenvolvimento (ADR-0044)
        .package(url: "https://github.com/pointfreeco/swift-snapshot-testing", exact: "1.19.7"),
        // Tests only: mocked layer of the SwiftUI screens, read and tapped on the Mac (DEC-291)
        .package(url: "https://github.com/nalexn/ViewInspector", exact: "0.10.5"),
    ],
    targets: [
        .target(
            name: "MFPFeatureWorkouts",
            dependencies: [
                .product(name: "MFPCommon", package: "Core"),
                .product(name: "MFPContracts", package: "Core"),
                .product(name: "MFPNetworking", package: "Core"),
                .product(name: "MFPDesignSystem", package: "Core"),
                .product(name: "MFPNavigation", package: "Core"),
                .product(name: "MFPNotifications", package: "Core"),
            ],
            // Base exercise catalog (ART-EXERCICIOS), copied from 01-requisitos-funcionais by the catalog generator.
            resources: [.copy("Resources/exercise-catalog.json")]
        ),
        .target(
            name: "MFPFeatureWorkoutsFakes",
            dependencies: [
                "MFPFeatureWorkouts",
                .product(name: "MFPCommon", package: "Core"),
            ]
        ),
        .testTarget(
            name: "MFPFeatureWorkoutsTests",
            dependencies: [
                "MFPFeatureWorkouts", "MFPFeatureWorkoutsFakes",
                .product(name: "MFPTesting", package: "Core"),
                .product(name: "SnapshotTesting", package: "swift-snapshot-testing"),
                .product(name: "ViewInspector", package: "ViewInspector"),
            ]
        ),
    ],
    swiftLanguageModes: [.v6]
)
