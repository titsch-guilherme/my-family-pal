// swift-tools-version: 6.2
// Feature `Goals`: depende SÓ de Core. Nunca declare dependência de outra feature.
import PackageDescription

let package = Package(
    name: "MFPFeatureGoals",
    platforms: [.iOS(.v26), .macOS(.v26)],
    products: [.library(name: "MFPFeatureGoals", targets: ["MFPFeatureGoals"])],
    dependencies: [.package(path: "../../Core")],
    targets: [
        .target(
            name: "MFPFeatureGoals",
            dependencies: [
                .product(name: "MFPCommon", package: "Core"),
                .product(name: "MFPDesignSystem", package: "Core"),
                .product(name: "MFPNavigation", package: "Core"),
            ]
        ),
        .testTarget(
            name: "MFPFeatureGoalsTests",
            dependencies: ["MFPFeatureGoals", .product(name: "MFPTesting", package: "Core")]
        ),
    ],
    swiftLanguageModes: [.v6]
)
