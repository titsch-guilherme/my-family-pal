import Foundation
import MFPDesignSystem
import MFPNavigation
import SwiftUI

/// Accessibility identifiers of the Home areas (tests, captures and Maestro).
public enum HomeTags {
    public static let loading = "home-loading"
    public static let steps = "home-steps"
    public static let notice = "home-notice"
    public static let shortcuts = "home-shortcuts"
    public static let assistant = "home-assistant"
}

/// Home (07-inicio, approved InicioPainel prototype): greeting and date, the day of whoever is using the app, the guide of a
/// new family, the notices, the widgets of today, of the streak and of the week, the shortcuts and the assistant's entry, in
/// this reading order at every size (RN-INI-PAINEL-002). From 840 pt a centered 720 pt column with the bar; shortcuts two
/// per row and four from 600 pt, "Atualizar" in the bar from 600 pt (RN-INI-RESUMO-008).
struct HomeView: View {
    @State var model: HomeModel
    let navigator: any Navigator
    let shortcuts: [ShortcutOption]
    let launched: HomeLaunched
    /// Taps on the Home destination already at the root: scroll to the top (RN-APP-NAV-005).
    var reselections: Int = 0

    @State var snackbar = MfpSnackbarCenter()
    @Environment(\.mfpLeadingNavigationWidth) private var leadingNavigation

    var body: some View {
        GeometryReader { geo in
            let window = geo.size.width + leadingNavigation
            let expanded = window >= 840
            let side: CGFloat = expanded ? max(24, (geo.size.width - 720) / 2) : window < 600 ? 16 : 24
            VStack(spacing: 0) {
                topBar(wide: window >= 600).padding(.horizontal, expanded ? side - MfpSpace.s6 : 0)
                if let stale {
                    MfpBanner(stale, tone: .warning, glyph: MfpGlyph.wifiOff)
                        .padding(.horizontal, side).padding(.vertical, MfpSpace.s2)
                        .accessibilityIdentifier("mfp-offline-banner")
                }
                ScrollViewReader { proxy in
                    ScrollView {
                        HomeBody(model: model, shortcuts: shortcuts, wideShortcuts: window >= 600, actions: actions)
                            .padding(.horizontal, side).padding(.top, MfpSpace.s2).padding(.bottom, MfpSpace.s4)
                            .id("top")
                    }
                    .onChange(of: reselections) { _, _ in withAnimation { proxy.scrollTo("top", anchor: .top) } }
                }
                .refreshable { await pullToRefresh() }
                .overlay(alignment: .top) {
                    if model.refreshing { MfpProgressBar(T.dataRefreshing, showLabel: false).padding(.horizontal, side) }
                }
            }
            // The prototype's snackbar sits 84 pt above the bottom of the window: above the TabBar on a phone, and as
            // high from 600 pt, where the rail leaves the bottom free. Centered in the window (the prototype's snackbar ignores the rail).
            .overlay {
                Color.clear.mfpSnackbar(snackbar)
                    .padding(.bottom, window >= 600 ? 68 : 0).padding(.leading, -leadingNavigation)
            }
        }
        .background(MfpColor.bgApp)
        .accessibilityAction(named: Text(T.dataRefresh)) { Task { await pullToRefresh() } }
        .onChange(of: model.refreshedCount) { _, _ in AccessibilityNotification.Announcement(model.refreshFailed ? T.dataRefreshFailedShowing(Self.time(model.savedAt)) : T.dataRefreshed).post() }
        .task(id: launched) {
            await model.start(launched)
            await model.waitForFamily()
        }
        // The record and the celebration wait for the member's preferences.
        .onChange(of: model.preferences.loaded) { _, _ in Task { await model.settle() } }
        .task {
            // The greeting changes at 5h, 12h and 18h (RF-INI-RESUMO-001 C06) and the next meal with its window.
            while !Task.isCancelled {
                try? await Task.sleep(for: .seconds(60))
                await model.tick()
            }
        }
    }

    private var name: String { firstName(model.context.value?.displayName ?? model.sessionName ?? "") }

    private var greeting: String {
        guard !name.isEmpty else { return T.homeTitle }
        return switch greetingPeriod(model.now) {
        case .morning: T.homeGreetingMorning(name)
        case .afternoon: T.homeGreetingAfternoon(name)
        case .evening: T.homeGreetingEvening(name)
        }
    }

    private func topBar(wide: Bool) -> some View {
        MfpTopBar(greeting, overline: Self.longDate(model.now.date), large: true, actions: {
            if wide, model.context.value != nil { MfpIconButton(T.dataRefresh, glyph: MfpGlyph.refresh) { Task { await pullToRefresh() } } }
            if !name.isEmpty {
                Button { navigator.go(to: .account) } label: {
                    // Inside the button, so the whole 48 pt answers the touch and not only the 32 pt avatar (DIV-2391).
                    MfpAvatar(name, size: .small).frame(width: 48, height: 48).contentShape(.rect)
                }
                    .buttonStyle(.plain)
                    // The avatar ends at the content's edge, as in the prototype; the target goes past it.
                    .padding(.trailing, -8)
                    .accessibilityLabel(T.profileTitle)
            }
        })
    }

    /// What is on screen is not from now: no connection, or a refresh failed, whoever asked for it (APP-P-10, DEC-415).
    private var stale: String? {
        guard let savedAt = model.savedAt else { return nil }
        if !model.isOnline { return T.dataOfflineShowing(Self.time(savedAt)) }
        return model.refreshFailed ? T.dataRefreshFailedShowing(Self.time(savedAt)) : nil
    }

    private var actions: HomeActions {
        HomeActions(
            navigate: { navigator.go(to: $0) },
            retry: { Task { await model.retry() } },
            dismissNotice: { model.dismissNotice($0) },
            dismissGuide: { model.dismissGuide() },
            offlineAction: { snackbar.show(MfpSnackbarMessage(T.dataOfflineAction)) },
            isOnline: model.isOnline)
    }

    /// Offline, the screen says it cannot and shows when the data is from (RF-APP-DADOS-003 C03).
    private func pullToRefresh() async {
        guard model.isOnline else { snackbar.show(MfpSnackbarMessage(T.dataOfflinePull(Self.time(model.savedAt)))); return }
        await model.refresh()
    }

    /// Time of the stored data, in the app language's format (18:42 in Portuguese, 6:42 PM in English).
    static func time(_ date: Date?) -> String {
        date.map { $0.formatted(Date.FormatStyle(date: .omitted, time: .shortened).locale(locale)) } ?? ""
    }

    /// "Terça-feira, 8 de dezembro" in the app language (RN-INI-RESUMO-001).
    static func longDate(_ date: LocalDate) -> String {
        let weekday = Self.weekdayName(date)
        let month = Self.monthName(date.month)
        let text = T.portuguese ? "\(weekday), \(date.day) de \(month)" : "\(weekday), \(month) \(date.day)"
        return text.prefix(1).uppercased() + text.dropFirst()
    }

    static var locale: Locale { Locale(identifier: T.portuguese ? "pt_BR" : "en_US") }

    static func weekdayName(_ date: LocalDate) -> String {
        // ISO weekday 1 = Monday; `standaloneWeekdaySymbols` starts on Sunday.
        var calendar = Calendar(identifier: .gregorian)
        calendar.locale = locale
        return calendar.standaloneWeekdaySymbols[date.weekday % 7]
    }

    static func monthName(_ month: Int) -> String {
        var calendar = Calendar(identifier: .gregorian)
        calendar.locale = locale
        return calendar.standaloneMonthSymbols[month - 1]
    }
}

/// Who the Home talks to when the member acts.
struct HomeActions {
    var navigate: (Route) -> Void
    var retry: () -> Void
    var dismissNotice: (String) -> Void
    var dismissGuide: () -> Void
    /// An action that changes family data, offline (RF-INI-RESUMO-007 C04).
    var offlineAction: () -> Void
    var isOnline: Bool
}

private struct HomeBody: View {
    let model: HomeModel
    let shortcuts: [ShortcutOption]
    let wideShortcuts: Bool
    let actions: HomeActions

    var body: some View {
        switch model.context {
        case .loading:
            PanelFirstLoad(order: model.order)
        case .failed:
            CardError(text: T.homeError, retry: actions.retry)
        case .ready:
            let panel = model.panel
            // The panel is about whoever is using the app: its diary is their own, not the one last seen there.
            let open = { (route: Route) in actions.navigate(route == .diary ? panel.map { .memberDiary(memberId: $0.me) } ?? route : route) }
            MfpWidgetGrid {
                if let panel {
                    PanelEnergy(state: panel, navigate: open)
                    if let guide = model.guide { GuideCard(tabs: guide, me: panel.me, navigate: open, dismiss: actions.dismissGuide) }
                }
                noticesCard
                if let panel {
                    HomePanel(state: panel, navigate: open, generate: { changingFamilyData(.menu) }, retry: actions.retry)
                }
                if !shortcuts.isEmpty { Shortcuts(shortcuts: shortcuts, wide: wideShortcuts, navigate: actions.navigate) }
                if model.launched.assistant { AssistantEntry { actions.navigate(.assistant) } }
            }
        }
    }

    /// A screen that changes family data does not open offline: it says why (RF-INI-RESUMO-007 C04).
    private func changingFamilyData(_ route: Route) {
        if actions.isOnline { actions.navigate(route) } else { actions.offlineAction() }
    }

    /// RF-INI-RESUMO-002: the top of the stack.
    @ViewBuilder private var noticesCard: some View {
        switch model.notices {
        case .failed: CardError(text: T.homeNoticesLoadError, retry: actions.retry)
        case .loading: EmptyView()
        case .ready(let notices):
            if let top = notices.first {
                let (title, action, route, familyData): (String, String, Route, Bool) = switch top {
                case .failedInvite(let i): (T.homeNoticeFailedInvite(i.invitedName), T.homeNoticeFailedInviteAction, .familyMember(id: i.targetMemberId), false)
                case .draftMenu: (T.homeNoticeDraftMenu, T.homeNoticeDraftMenuAction, .menu, true)
                case .noMenu: (T.homeNoticeNoMenu, T.homeNoticeNoMenuAction, .menu, true)
                }
                let overline: String? = switch top {
                case _ where notices.count > 1: T.homeNoticePosition(1, notices.count)
                case .draftMenu(_, let week), .noMenu(let week): T.homeNoticeMenuWeek(PanelText.weekRange(week))
                default: nil
                }
                MfpCard(.brand) {
                    // mfp-card__overline and the title 4 pt below it.
                    VStack(alignment: .leading, spacing: 4) {
                        if let overline {
                            Text(overline.uppercased()).font(MfpFont.badge).tracking(0.6).foregroundStyle(MfpColor.textOnBrand)
                        }
                        MfpParagraph(title, .serif, size: 20, style: .title3, lineHeight: 1.25, color: MfpColor.textOnBrand)
                            .accessibilityAddTraits(.isHeader)
                    }
                    // Side by side while both fit; with a large font "Dispensar" goes to the next line (DIV-2392).
                    MfpCluster(spacing: MfpSpace.s2) {
                        MfpButton(action, variant: .onBrandSecondary, fullWidth: false) {
                            if familyData { changingFamilyData(route) } else { actions.navigate(route) }
                        }
                        MfpButton(T.homeDismiss, variant: .onBrandText, fullWidth: false) { actions.dismissNotice(top.key) }
                    }
                    .padding(.top, MfpSpace.s2)
                }
                .accessibilityIdentifier(HomeTags.notice)
            }
        }
    }
}

/// The card's error in its own place, with "Tentar de novo" (RF-INI-RESUMO-007 C01).
private struct CardError: View {
    let text: String
    let retry: () -> Void
    var body: some View {
        MfpBanner(text, tone: .danger, actions: {
            MfpButton(T.commonRetry, variant: .text, size: .small, fullWidth: false, action: retry)
        })
    }
}

/// RF-INI-ATALHO-001: two per row on a phone, four from 600 pt.
struct Shortcuts: View {
    let shortcuts: [ShortcutOption]
    let wide: Bool
    let navigate: (Route) -> Void

    var body: some View {
        let perRow = wide ? 4 : 2
        VStack(alignment: .leading, spacing: MfpSpace.s3) {
            Text(T.homeShortcutsTitle).font(MfpFont.title).foregroundStyle(MfpColor.textPrimary).accessibilityAddTraits(.isHeader)
            ForEach(Array(stride(from: 0, to: shortcuts.count, by: perRow)), id: \.self) { start in
                HStack(spacing: MfpSpace.s3) {
                    ForEach(shortcuts[start..<min(start + perRow, shortcuts.count)]) { s in
                        Button { navigate(s.route) } label: {
                            MfpCard {
                                MfpListItemIcon(path: Self.glyph(s), module: Self.module(s.destination))
                                Text(Self.label(s)).font(MfpFont.title).foregroundStyle(MfpColor.textPrimary)
                            }
                            .frame(maxWidth: .infinity, alignment: .leading)
                        }
                        .buttonStyle(.plain)
                    }
                    ForEach(0..<(perRow - min(perRow, shortcuts.count - start)), id: \.self) { _ in Color.clear.frame(maxWidth: .infinity, maxHeight: 0) }
                }
            }
        }
        .accessibilityIdentifier(HomeTags.shortcuts)
    }

    static func label(_ s: ShortcutOption) -> String {
        switch s.section {
        case .menu: T.navMenuSection
        case .diary: T.navDiary
        case .recipes: T.homeRecipes
        case .foods: T.homeFoods
        case .workouts: T.navWorkoutsSection
        case .goals: T.homeGoals
        case .measurements: T.navMeasurements
        default:
            switch s.destination {
            case .nutrition: T.navMenu
            case .health: T.navWorkouts
            case .assistant: T.navAssistant
            default: T.navFamily
            }
        }
    }

    static func glyph(_ s: ShortcutOption) -> String {
        if s.section == .measurements { return MfpGlyph.measurements }
        return switch s.destination {
        case .nutrition: MfpGlyph.food
        case .health: MfpGlyph.health
        case .assistant: MfpGlyph.assistant
        default: MfpGlyph.family
        }
    }

    static func module(_ d: MFPNavigation.Tab) -> MfpModule? {
        switch d {
        case .nutrition: .alimentacao
        case .health: .saude
        case .assistant: .assistente
        default: nil
        }
    }
}

/// RF-INI-RESUMO-005: the assistant's entry, as the Composer `--entry` (opens the Assistant).
private struct AssistantEntry: View {
    let open: () -> Void
    var body: some View {
        Button(action: open) {
            HStack(spacing: MfpSpace.s2) {
                StrokeGlyph(MfpGlyph.assistant).frame(width: 20, height: 20).foregroundStyle(MfpColor.moduleAssistenteFg)
                Text(T.homeAssistantEntry).font(MfpFont.body).foregroundStyle(MfpColor.textSecondary)
                    .frame(maxWidth: .infinity, alignment: .leading)
                ZStack {
                    Circle().fill(MfpColor.actionPrimaryBg)
                    StrokeGlyph(MfpGlyph.arrowUp).frame(width: 20, height: 20).foregroundStyle(MfpColor.actionPrimaryFg)
                }
                .frame(width: 44, height: 44)
                .accessibilityHidden(true)
            }
            .padding(.leading, MfpSpace.s4).padding(.trailing, MfpSpace.s1).padding(.vertical, MfpSpace.s1)
            .frame(minHeight: 52)
            .background(MfpColor.bgSurface, in: Capsule())
            .overlay(RoundedRectangle(cornerRadius: 999, style: .circular).strokeBorder(MfpColor.borderControl, lineWidth: 1.5))
            .contentShape(Capsule())
        }
        .buttonStyle(.plain)
        .padding(.vertical, MfpSpace.s2)
        .accessibilityIdentifier(HomeTags.assistant)
    }
}
