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
        Group {
            if !router.launched {
                ProgressView().frame(maxWidth: .infinity, maxHeight: .infinity).background(MfpColor.bgApp)
            } else if let entry = router.entry {
                entryView(entry).background(MfpColor.bgApp)
            } else {
                tabs
            }
        }
        .task { await dependencies.launch() }
        .fullScreenCover(item: inviteBinding) { invite in
            // Aceitar convite (RF-IDF-CONVITE-009 a -014), por cima de qualquer tela, com ou sem sessão.
            NavigationStack {
                dependencies.family.makeInviteView(token: invite.token, navigator: router)
                    .toolbar { ToolbarItem(placement: .cancellationAction) { Button("Fechar") { router.pendingInviteToken = nil } } }
            }
        }
        .sheet(isPresented: $router.showingAccount) {
            NavigationStack { dependencies.account.makeProfileView(navigator: router) }
        }
    }

    @ViewBuilder private func entryView(_ route: MFPNavigation.Route) -> some View {
        switch route {
        case .intro: dependencies.account.makeIntroView(navigator: router)
        case .accountStart: dependencies.account.makeStartView(navigator: router)
        case .accountTerms: dependencies.account.makeTermsView(navigator: router)
        default: dependencies.family.makeCreateFamilyView(navigator: router)
        }
    }

    private var tabs: some View {
        TabView(selection: $router.selectedTab) {
            Tab(AppText.pick("Início", "Home"), systemImage: "house", value: MFPNavigation.Tab.home) {
                NavigationStack { dependencies.home.makeRootView().navigationTitle(AppText.pick("Início", "Home")) }
            }
            Tab(AppText.pick("Alimentação", "Nutrition"), systemImage: "fork.knife", value: MFPNavigation.Tab.nutrition) {
                SectionSplitView(title: AppText.pick("Alimentação", "Nutrition"), sections: [
                    .init(title: AppText.pick("Alimentos", "Foods"), view: AnyView(dependencies.foods.makeRootView())),
                    .init(title: AppText.pick("Receitas", "Recipes"), view: AnyView(dependencies.recipes.makeRootView())),
                    .init(title: AppText.pick("Cardápio", "Menu"), view: AnyView(dependencies.menu.makeRootView())),
                ])
            }
            Tab(AppText.pick("Saúde", "Health"), systemImage: "figure.run", value: MFPNavigation.Tab.health) {
                SectionSplitView(title: AppText.pick("Saúde", "Health"), sections: [
                    .init(title: AppText.pick("Treinos", "Workouts"), view: AnyView(dependencies.workouts.makeRootView())),
                    .init(title: AppText.pick("Objetivos", "Goals"), view: AnyView(dependencies.goals.makeRootView())),
                ])
            }
            Tab(AppText.pick("Assistente", "Assistant"), systemImage: "sparkles", value: MFPNavigation.Tab.assistant) {
                NavigationStack { dependencies.assistant.makeRootView().navigationTitle(AppText.pick("Assistente", "Assistant")) }
            }
            Tab(AppText.pick("Família", "Family"), systemImage: "person.2", value: MFPNavigation.Tab.family) {
                dependencies.family.makeStack(path: $router.familyPath, navigator: router)
            }
        }
        .tabViewStyle(.sidebarAdaptable)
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

/// Textos do app shell em en-US (primário) e pt-BR, pelo idioma do aparelho (RNF-I18N-001).
enum AppText {
    static func pick(_ pt: String, _ en: String) -> String {
        (Locale.preferredLanguages.first?.hasPrefix("pt") ?? false) ? pt : en
    }
}
