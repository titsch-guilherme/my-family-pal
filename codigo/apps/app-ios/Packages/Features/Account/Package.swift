// swift-tools-version: 6.2
// Feature `Account`: depends ONLY on Core. Never declare a dependency on another feature.
import PackageDescription

let package = Package(
    name: "MFPFeatureAccount",
    platforms: [.iOS(.v26), .macOS(.v26)],
    products: [
        .library(name: "MFPFeatureAccount", targets: ["MFPFeatureAccount"]),
        // Código simulado (ADR-0051): só o app MyFamilyPalMock e os testes ligam este produto.
        .library(name: "MFPFeatureAccountFakes", targets: ["MFPFeatureAccountFakes"]),
    ],
    dependencies: [
        .package(path: "../../Core"),
        // Tests only: native screenshots for the development audit (ADR-0044)
        .package(url: "https://github.com/pointfreeco/swift-snapshot-testing", exact: "1.19.7"),
        // Tests only: mocked layer of the SwiftUI screens, read and tapped on the Mac (DEC-291)
        .package(url: "https://github.com/nalexn/ViewInspector", exact: "0.10.5"),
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
        .target(
            name: "MFPFeatureAccountFakes",
            dependencies: [
                "MFPFeatureAccount",
                .product(name: "MFPCommon", package: "Core"),
                .product(name: "MFPAuth", package: "Core"),
                .product(name: "MFPConfig", package: "Core"),
                .product(name: "MFPAuthFakes", package: "Core"),
            ]
        ),
        .testTarget(
            name: "MFPFeatureAccountTests",
            dependencies: [
                "MFPFeatureAccount", "MFPFeatureAccountFakes",
                .product(name: "MFPAuthFakes", package: "Core"),
                .product(name: "MFPTesting", package: "Core"),
                .product(name: "SnapshotTesting", package: "swift-snapshot-testing"),
                .product(name: "ViewInspector", package: "ViewInspector"),
            ]
        ),
    ],
    swiftLanguageModes: [.v6]
)
