// swift-tools-version: 6.2
// Feature `Account`: depends ONLY on Core. Never declare a dependency on another feature.
import PackageDescription

let package = Package(
    name: "MFPFeatureAccount",
    platforms: [.iOS(.v26), .macOS(.v26)],
    products: [.library(name: "MFPFeatureAccount", targets: ["MFPFeatureAccount"])],
    dependencies: [
        .package(path: "../../Core"),
        // Tests only: native screenshots for the development audit (ADR-0044)
        .package(url: "https://github.com/pointfreeco/swift-snapshot-testing", exact: "1.19.7"),
    ],
    targets: [
        .target(
            name: "MFPFeatureAccount",
            dependencies: [
                .product(name: "MFPCommon", package: "Core"),
                .product(name: "MFPDesignSystem", package: "Core"),
                .product(name: "MFPNavigation", package: "Core"),
                .product(name: "MFPAuth", package: "Core"),
                .product(name: "MFPConfig", package: "Core"),
                .product(name: "MFPContracts", package: "Core"),
                .product(name: "MFPNetworking", package: "Core"),
            ]
        ),
        .testTarget(
            name: "MFPFeatureAccountTests",
            dependencies: [
                "MFPFeatureAccount",
                .product(name: "MFPTesting", package: "Core"),
                .product(name: "SnapshotTesting", package: "swift-snapshot-testing"),
            ]
        ),
    ],
    swiftLanguageModes: [.v6]
)
