import MFPNavigation
import SwiftUI

@main
struct MyFamilyPalApp: App {
    @State private var dependencies = AppDependencies.variant()

    var body: some Scene {
        WindowGroup {
            RootView(dependencies: dependencies, router: dependencies.router)
                .tint(MfpTint.color)
                .onOpenURL { url in dependencies.handle(url: url) }
        }
    }
}
