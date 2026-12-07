// swift-tools-version: 6.2
// Feature `Workouts`: depende SÓ de Core. Nunca declare dependência de outra feature.
import PackageDescription

let package = Package(
    name: "MFPFeatureWorkouts",
    platforms: [.iOS(.v26), .macOS(.v26)],
    products: [.library(name: "MFPFeatureWorkouts", targets: ["MFPFeatureWorkouts"])],
    dependencies: [.package(path: "../../Core")],
    targets: [
        .target(
            name: "MFPFeatureWorkouts",
            dependencies: [
                .product(name: "MFPCommon", package: "Core"),
                .product(name: "MFPDesignSystem", package: "Core"),
                .product(name: "MFPNavigation", package: "Core"),
            ]
        ),
        .testTarget(
            name: "MFPFeatureWorkoutsTests",
            dependencies: ["MFPFeatureWorkouts", .product(name: "MFPTesting", package: "Core")]
        ),
    ],
    swiftLanguageModes: [.v6]
)
