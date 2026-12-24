// swift-tools-version: 6.2
// Feature `Onboarding`: depends ONLY on Core. Never declare a dependency on another feature. The same in every variant
// (ADR-0051): the pages and the record live in the app, so there is no Fakes product.
import PackageDescription

let package = Package(
    name: "MFPFeatureOnboarding",
    platforms: [.iOS(.v26), .macOS(.v26)],
    products: [
        .library(name: "MFPFeatureOnboarding", targets: ["MFPFeatureOnboarding"]),
    ],
    dependencies: [
        .package(path: "../../Core"),
        // Tests only: native captures of the development audit (ADR-0044)
        .package(url: "https://github.com/pointfreeco/swift-snapshot-testing", exact: "1.19.7"),
        // Tests only: the screen built, read and tapped (mocked layer, DEC-291)
        .package(url: "https://github.com/nalexn/ViewInspector", exact: "0.10.5"),
    ],
    targets: [
        .target(name: "MFPFeatureOnboarding", dependencies: [.product(name: "MFPDesignSystem", package: "Core")]),
        .testTarget(
            name: "MFPFeatureOnboardingTests",
            dependencies: [
                "MFPFeatureOnboarding",
                .product(name: "MFPTesting", package: "Core"),
                .product(name: "SnapshotTesting", package: "swift-snapshot-testing"),
                .product(name: "ViewInspector", package: "ViewInspector"),
            ]
        ),
    ],
    swiftLanguageModes: [.v6]
)
