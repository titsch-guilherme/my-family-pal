import MFPDesignSystem
import MFPNavigation
import SwiftUI

/// Moldura do app. `TabView` (chrome do sistema, Liquid Glass) vira barra lateral em largura regular
/// (`.sidebarAdaptable`, ADR-0028). Cada aba de duas ou mais telas usa `NavigationSplitView`
/// (lista-detalhe em largura expandida; pilha em compact).
struct RootView: View {
    let dependencies: AppDependencies
    @Bindable var router: AppRouter

    var body: some View {
        TabView(selection: $router.selectedTab) {
            Tab("Início", systemImage: "house", value: MFPNavigation.Tab.home) {
                NavigationStack { dependencies.home.makeRootView().navigationTitle("Início") }
            }
            Tab("Alimentação", systemImage: "fork.knife", value: MFPNavigation.Tab.nutrition) {
                SectionSplitView(title: "Alimentação", sections: [
                    .init(title: "Alimentos", view: AnyView(dependencies.foods.makeRootView())),
                    .init(title: "Receitas", view: AnyView(dependencies.recipes.makeRootView())),
                    .init(title: "Cardápio", view: AnyView(dependencies.menu.makeRootView())),
                ])
            }
            Tab("Saúde", systemImage: "figure.run", value: MFPNavigation.Tab.health) {
                SectionSplitView(title: "Saúde", sections: [
                    .init(title: "Treinos", view: AnyView(dependencies.workouts.makeRootView())),
                    .init(title: "Objetivos", view: AnyView(dependencies.goals.makeRootView())),
                ])
            }
            Tab("Assistente", systemImage: "sparkles", value: MFPNavigation.Tab.assistant) {
                NavigationStack { dependencies.assistant.makeRootView().navigationTitle("Assistente") }
            }
            Tab("Família", systemImage: "person.2", value: MFPNavigation.Tab.family) {
                NavigationStack { dependencies.family.makeRootView() }
            }
        }
        .tabViewStyle(.sidebarAdaptable)
        .sheet(item: inviteBinding) { invite in
            // Aceite de convite pertence a Account/Family; aqui só o ponto de entrada do deep link.
            Text("Convite \(invite.token)").font(MfpFont.body).padding()
        }
    }

    private var inviteBinding: Binding<InviteItem?> {
        Binding(get: { router.pendingInviteToken.map(InviteItem.init(token:)) },
                set: { if $0 == nil { router.pendingInviteToken = nil } })
    }
}

private struct InviteItem: Identifiable { let token: String; var id: String { token } }

struct AppSection: Identifiable {
    let title: String
    let view: AnyView
    var id: String { title }
}

struct SectionSplitView: View {
    let title: String
    let sections: [AppSection]
    @State private var selection: AppSection.ID?

    var body: some View {
        NavigationSplitView {
            List(sections, selection: $selection) { section in
                Text(section.title)
            }
            .navigationTitle(title)
        } detail: {
            if let section = sections.first(where: { $0.id == selection }) ?? sections.first {
                section.view
            }
        }
    }
}
