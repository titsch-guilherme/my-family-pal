import BackgroundTasks
import MFPNavigation
import SwiftUI

@main
struct MyFamilyPalApp: App {
    @State private var dependencies = AppDependencies.variant()
    @Environment(\.scenePhase) private var scenePhase

    /// Background refresh that sends the workouts saved without network (ADR-0039).
    static let workoutsSync = "com.myfamilypal.workouts-sync"

    var body: some Scene {
        WindowGroup {
            RootView(dependencies: dependencies, router: dependencies.router)
                .tint(MfpTint.color)
                .onOpenURL { url in dependencies.handle(url: url) }
        }
        .onChange(of: scenePhase) { _, phase in
            switch phase {
            case .active: Task { await dependencies.workouts.syncPending() }
            case .background: try? BGTaskScheduler.shared.submit(BGAppRefreshTaskRequest(identifier: Self.workoutsSync))
            default: break
            }
        }
        .backgroundTask(.appRefresh(Self.workoutsSync)) { await dependencies.workouts.syncPending() }
    }
}
