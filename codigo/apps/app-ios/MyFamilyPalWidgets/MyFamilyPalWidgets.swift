import MFPFeatureWorkouts
import SwiftUI
import WidgetKit

/// Extensão de widgets do app: por ora só a Live Activity da sessão de treino (ADR-0039).
@main
struct MyFamilyPalWidgets: WidgetBundle {
    var body: some Widget {
        WorkoutLiveActivityWidget()
    }
}
