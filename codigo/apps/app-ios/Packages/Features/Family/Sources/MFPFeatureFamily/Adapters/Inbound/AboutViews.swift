import Foundation
import MFPConfig
import MFPContracts
import MFPDesignSystem
import MFPNavigation
#if canImport(UIKit)
import SafariServices
#endif
import SwiftUI

// About the app (prototype identidade-e-familia/SobreApp; RF-IDF-SOBRE-001 to -006). Internal screens of Family:
// no TabBar on the phone (RF-APP-NAV-005, DEC-215); from 840 pt of window the hub is the detail of the family
// list-detail. Pages outside the app open in the browser, and only with a connection (RF-APP-DADOS-004).

/// Version and build of the installed app (`CFBundleShortVersionString` and `CFBundleVersion`, RN-IDF-SOBRE-002).
public struct AppVersion: Equatable, Sendable {
    public let version: String, build: String
    public init(version: String, build: String) { self.version = version; self.build = build }
    public static func of(_ bundle: Bundle = .main) -> AppVersion {
        AppVersion(version: bundle.object(forInfoDictionaryKey: "CFBundleShortVersionString") as? String ?? "",
                   build: bundle.object(forInfoDictionaryKey: "CFBundleVersion") as? String ?? "")
    }
}

/// Accepted legal versions and the date, already in the language's format.
public struct AcceptedLegal: Equatable, Sendable {
    public let versions: LegalVersions, date: String
}

/// Accepted date in the language's short numeric form: 08/12/2026 in pt-BR, 12/08/2026 in en-US.
func formatAcceptedDate(_ iso: String, portuguese: Bool = T.portuguese, timeZone: TimeZone = .current) -> String {
    let parser = ISO8601DateFormatter()
    parser.formatOptions = [.withInternetDateTime]
    let fractional = ISO8601DateFormatter()
    fractional.formatOptions = [.withInternetDateTime, .withFractionalSeconds]
    guard let date = parser.date(from: iso) ?? fractional.date(from: iso) else { return "" }
    let out = DateFormatter()
    out.locale = Locale(identifier: "en_US_POSIX")
    out.timeZone = timeZone
    out.dateFormat = portuguese ? "dd/MM/yyyy" : "MM/dd/yyyy"
    return out.string(from: date)
}

/// "Sobre o app" and its screens: the family (accepted terms, the list beside it), version and the license list.
@Observable @MainActor
public final class AboutModel: FamilyActionModel {
    public private(set) var family: FamilyData?
    public private(set) var licenses: Load<[LicenseEntry]> = .loading
    public let appVersion: AppVersion
    let environment: AppEnvironment
    private let licenseSource: any LicenseSource
    /// Opens a page outside the app (the view sets the system's `openURL`; the tests record).
    @ObservationIgnored var opener: (URL) -> Void = { _ in }

    init(useCases: FamilyUseCases, flash: FamilyFlash, env: FamilyDataEnvironment?, licenses: any LicenseSource,
         appVersion: AppVersion, environment: AppEnvironment) {
        self.licenseSource = licenses; self.appVersion = appVersion; self.environment = environment
        super.init(useCases: useCases, flash: flash, env: env)
    }

    /// Opens with what is saved on the device (RF-APP-DADOS-001), then updates; the licenses are in the app.
    public func load() async {
        if family == nil, let snap = await env?.read() { family = snap.data; savedAt = snap.savedAt }
        await refresh()
        if licenses.value == nil { await loadLicenses() }
    }

    override public func refresh() async {
        guard let data = try? await useCases.loadFamily() else { refreshFailed = family != nil; return }
        refreshFailed = false
        family = data
        if let env { savedAt = await env.write(data) }
    }

    public func loadLicenses() async {
        do { licenses = .ready(try await licenseSource.list()) } catch { licenses = .failed(FamilyError(.notFound, "licenses")) }
    }

    /// Version and date the person accepted (RF-IDF-SOBRE-003 C01, C06): only what is in their own record.
    public var accepted: AcceptedLegal? {
        guard let context = family?.context, let versions = LegalVersions(context.termsAcceptedVersion),
              let at = context.termsAcceptedAt else { return nil }
        return AcceptedLegal(versions: versions, date: formatAcceptedDate(at))
    }

    /// Landing page of the same environment, in the app's language (RF-IDF-SOBRE-003 C02 to C04).
    public func legalURL(_ page: LegalPage) -> URL {
        LegalLinks.url(environment, page, language: T.portuguese ? "pt-BR" : "en-US")
    }

    /// Browser or e-mail, only with a connection; without one, the notice and nothing opens (RF-IDF-SOBRE-003 C05).
    public func open(_ url: URL) {
        guard isOnline else { flash.toast = T.aboutOffline; return }
        opener(url)
    }
}

/// "Sobre o app" at the end of the Family list, for everyone who sees it (RF-IDF-SOBRE-001).
struct AboutEntry: View {
    var selected = false
    var body: some View {
        MfpListItem(T.aboutEntry, meta: T.aboutEntryMeta, selected: selected, chevron: true) {
            MfpListItemIcon(path: MfpGlyph.info)
        }
        .accessibilityAddTraits(selected ? .isSelected : [])
    }
}

/// Glyphs of the SobreApp prototype (Lucide).
enum AboutGlyph {
    static let help = "M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0zM9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3M12 17h.01"
    static let external = "M15 3h6v6M10 14 21 3M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"
    static let shieldCheck = "M12 3l7 3v5c0 4.5-3 8.5-7 10-4-1.5-7-5.5-7-10V6zM9 12l2 2 4-4"
}

/// Section title of the About screens: 12 pt 700 uppercase, secondary, as a header.
private struct SectionTitle: View {
    let text: String
    init(_ text: String) { self.text = text }
    var body: some View {
        Text(text.uppercased()).font(MfpFont.badge).tracking(0.6).foregroundStyle(MfpColor.textSecondary)
            .padding(.bottom, MfpSpace.s2)
            .accessibilityAddTraits(.isHeader)
    }
}

/// Frame of the About screens: 560 pt column, 20 pt between blocks, the toast; the wide pane has no back on the hub.
private struct AboutFrame: ViewModifier {
    let model: AboutModel
    let title: String
    let back: Bool
    @Environment(\.openURL) private var openURL
    @State private var page: InAppPage?

    func body(content: Content) -> some View {
        content
            .mfpTopBar(title, back: back, backLabel: T.commonBack)
            .mfpHidesTabBarOnPhone()
            .modifier(ToastOverlay(flash: model.flash, internalScreen: true))
            .onAppear { model.opener = { open($0) } }
            #if canImport(UIKit)
            .fullScreenCover(item: $page) { InAppBrowser(url: $0.url).ignoresSafeArea() }
            #endif
    }

    /// A web page opens in the system browser inside the app, and closing it comes back to this screen
    /// (RF-IDF-SOBRE-003 C02); anything else (the e-mail address) goes to the app the system picks.
    private func open(_ url: URL) {
        #if canImport(UIKit)
        if url.scheme == "http" || url.scheme == "https" { page = InAppPage(url: url); return }
        #endif
        openURL(url)
    }
}

private struct InAppPage: Identifiable {
    let url: URL
    var id: URL { url }
}

#if canImport(UIKit)
/// The system browser as a sheet of the app (`SFSafariViewController`): its own "OK" closes it.
private struct InAppBrowser: UIViewControllerRepresentable {
    let url: URL
    func makeUIViewController(context: Context) -> SFSafariViewController { SFSafariViewController(url: url) }
    func updateUIViewController(_ controller: SFSafariViewController, context: Context) {}
}
#endif

/// Hub: name, version and build, and the four items (RF-IDF-SOBRE-002, -003).
struct AboutView: View {
    @State var model: AboutModel
    /// In the list-detail pane (≥ 840 pt): no back button, the family list is beside it.
    var pane = false

    var body: some View {
        MfpScreen(maxWidth: 560, spacing: MfpSpace.s5) {
            HStack(spacing: MfpSpace.s3) {
                // The symbol alone, as the prototype draws it.
                MfpBrandSymbol().frame(width: 48, height: 48)
                VStack(alignment: .leading, spacing: 2) {
                    Text(T.brand).font(MfpFont.title).foregroundStyle(MfpColor.textPrimary)
                    Text(T.aboutVersion(model.appVersion.version, model.appVersion.build))
                        .font(MfpFont.bodySm).foregroundStyle(MfpColor.textSecondary)
                }
            }
            .accessibilityElement(children: .combine)
            VStack(spacing: 0) {
                NavigationLink(value: Route.familyAboutFaq) {
                    MfpListItem(T.aboutFaq, meta: T.aboutFaqMeta, divided: true, chevron: true) { MfpListItemIcon(path: AboutGlyph.help) }
                }
                .buttonStyle(.plain)
                MfpListDivider()
                legalRow(T.termsTerms, meta: model.accepted.map { T.aboutLegalAccepted($0.versions.terms, $0.date) }, page: .terms)
                MfpListDivider()
                legalRow(T.termsPolicy, meta: model.accepted.map { T.aboutLegalAccepted($0.versions.privacy, $0.date) }, page: .privacy)
                MfpListDivider()
                NavigationLink(value: Route.familyAboutLicenses) {
                    MfpListItem(T.aboutLicenses, meta: T.aboutLicensesMeta, divided: true, chevron: true) {
                        MfpListItemIcon(path: AboutGlyph.shieldCheck)
                    }
                }
                .buttonStyle(.plain)
            }
            .mfpDividedList()
        }
        .modifier(AboutFrame(model: model, title: T.aboutTitle, back: !pane))
        .task { await model.load() }
    }

    private func legalRow(_ title: String, meta: String?, page: LegalPage) -> some View {
        Button { model.open(model.legalURL(page)) } label: {
            MfpListItem(title, meta: meta, divided: true) {
                MfpListItemIcon(path: MfpGlyph.document)
            } trailing: {
                StrokeGlyph(AboutGlyph.external).frame(width: 20, height: 20).foregroundStyle(MfpColor.textSecondary)
            }
        }
        .buttonStyle(.plain)
        .accessibilityHint(T.aboutOpensInBrowser)
    }
}

/// FAQ texts by topic, from the `about` group of the catalog.
private func faqTexts(_ topic: FaqTopic) -> (name: String, items: [(String, String)]) {
    switch topic {
    case .family: (T.aboutFaqTopicsItem1, [(T.aboutFaqFamilyQuestionsItem1, T.aboutFaqFamilyAnswersItem1),
                                          (T.aboutFaqFamilyQuestionsItem2, T.aboutFaqFamilyAnswersItem2),
                                          (T.aboutFaqFamilyQuestionsItem3, T.aboutFaqFamilyAnswersItem3)])
    case .food: (T.aboutFaqTopicsItem2, [(T.aboutFaqFoodQuestionsItem1, T.aboutFaqFoodAnswersItem1),
                                        (T.aboutFaqFoodQuestionsItem2, T.aboutFaqFoodAnswersItem2),
                                        (T.aboutFaqFoodQuestionsItem3, T.aboutFaqFoodAnswersItem3)])
    case .health: (T.aboutFaqTopicsItem3, [(T.aboutFaqHealthQuestionsItem1, T.aboutFaqHealthAnswersItem1),
                                          (T.aboutFaqHealthQuestionsItem2, T.aboutFaqHealthAnswersItem2)])
    case .assistant: (T.aboutFaqTopicsItem4, [(T.aboutFaqAssistantQuestionsItem1, T.aboutFaqAssistantAnswersItem1),
                                             (T.aboutFaqAssistantQuestionsItem2, T.aboutFaqAssistantAnswersItem2)])
    case .account: (T.aboutFaqTopicsItem5, [(T.aboutFaqAccountQuestionsItem1, T.aboutFaqAccountAnswersItem1),
                                           (T.aboutFaqAccountQuestionsItem2, T.aboutFaqAccountAnswersItem2)])
    }
}

/// Questions grouped by topic, all closed; several answers may stay open (RF-IDF-SOBRE-006). Bundled: opens offline.
struct AboutFaqView: View {
    @State var model: AboutModel
    let navigator: any Navigator
    /// Open answers (capture tests can open some already).
    @State var expanded: Set<String> = []

    var body: some View {
        let available = Set(MFPNavigation.Tab.allCases.filter { navigator.allows($0.root) }.map(\.rawValue))
        MfpScreen(maxWidth: 560, spacing: MfpSpace.s5) {
            ForEach(AboutRules.visibleTopics(available: available), id: \.self) { topic in
                let texts = faqTexts(topic)
                VStack(alignment: .leading, spacing: 0) {
                    SectionTitle(texts.name)
                    MfpAccordion(items: texts.items.enumerated().map { i, qa in
                        MfpAccordionItem(id: "\(topic)-\(i)", question: qa.0, answer: qa.1)
                    }, expanded: $expanded)
                }
            }
            VStack(alignment: .leading, spacing: MfpSpace.s2) {
                Text(T.aboutFaqMore).font(MfpFont.title).foregroundStyle(MfpColor.textPrimary)
                if navigator.allows(.assistant) {
                    MfpButton(T.aboutFaqAskAssistant, variant: .secondary, fullWidth: false) { navigator.go(to: .assistant) }
                }
                MfpButton(T.aboutFaqContact, variant: .text, fullWidth: false) {
                    model.open(URL(string: "mailto:\(AboutRules.supportEmail)")!)
                }
            }
            .padding(.top, MfpSpace.s2)
        }
        .modifier(AboutFrame(model: model, title: T.aboutFaq, back: true))
    }
}

/// Data and content first, then the open source libraries of this build (RF-IDF-SOBRE-004, -005).
struct AboutLicensesView: View {
    @State var model: AboutModel

    var body: some View {
        MfpScreen(maxWidth: 560, spacing: MfpSpace.s5) {
            VStack(alignment: .leading, spacing: 0) {
                SectionTitle(T.aboutDataSection)
                VStack(spacing: MfpSpace.s3) {
                    ForEach(DataSource.allCases, id: \.self) { source in
                        MfpCard {
                            // The prototype's 6 pt above each paragraph (`margin-top: 6px`), tighter than the card's gap.
                            VStack(alignment: .leading, spacing: 6) {
                                Text(source.name).font(MfpFont.title)
                                Text(source.body)
                                    .font(MfpFont.bodySm).foregroundStyle(MfpColor.textSecondary).mfpLineHeight(1.45, size: 14)
                                if source.openCopy != nil {
                                    Text(T.aboutOffOpenCopyBody)
                                        .font(MfpFont.bodySm).foregroundStyle(MfpColor.textSecondary).mfpLineHeight(1.45, size: 14)
                                }
                            }
                            MfpCluster {
                                MfpButton(T.aboutSourceLink, variant: .text, size: .small, fullWidth: false) { model.open(source.source) }
                                MfpButton(T.aboutLicenseLink, variant: .text, size: .small, fullWidth: false) { model.open(source.license) }
                                if let copy = source.openCopy {
                                    MfpButton(T.aboutOpenDataLink, variant: .text, size: .small, fullWidth: false) { model.open(copy) }
                                }
                            }
                        }
                    }
                }
            }
            VStack(alignment: .leading, spacing: 0) {
                SectionTitle(T.aboutLibrariesSection)
                Text(T.aboutLibrariesLead).font(MfpFont.bodySm).foregroundStyle(MfpColor.textSecondary)
                    .padding(.bottom, MfpSpace.s3)
                switch model.licenses {
                case .loading:
                    ProgressView(T.commonLoading).frame(maxWidth: .infinity)
                case .failed:
                    MfpEmptyState(T.commonNetwork, tone: .danger) {
                        MfpButton(T.commonRetry, variant: .outline) { Task { await model.loadLicenses() } }
                    }
                case .ready(let entries):
                    VStack(spacing: 0) {
                        ForEach(Array(entries.enumerated()), id: \.element.id) { i, entry in
                            if i > 0 { MfpListDivider() }
                            NavigationLink(value: Route.familyAboutLicense(id: entry.id)) {
                                MfpListItem(entry.name, meta: T.aboutLibraryMeta(entry.version, entry.spdx), divided: true, chevron: true)
                            }
                            .buttonStyle(.plain)
                        }
                    }
                    .mfpDividedList()
                }
            }
        }
        .modifier(AboutFrame(model: model, title: T.aboutLicenses, back: true))
        .task { if model.licenses.value == nil { await model.loadLicenses() } }
    }
}

/// Full license text of one component, with its copyright notice (RF-IDF-SOBRE-004 C03).
struct AboutLicenseView: View {
    @State var model: AboutModel
    let licenseId: String

    var body: some View {
        MfpScreen(maxWidth: 560, spacing: MfpSpace.s4) {
            if let entry = model.licenses.value?.first(where: { $0.id == licenseId }) {
                VStack(alignment: .leading, spacing: 2) {
                    Text(entry.name).font(MfpFont.title).foregroundStyle(MfpColor.textPrimary).accessibilityAddTraits(.isHeader)
                    Text(T.aboutLibraryMeta(entry.version, entry.spdx)).font(MfpFont.bodySm).foregroundStyle(MfpColor.textSecondary)
                }
                Text(entry.text).font(MfpFont.bodySm).foregroundStyle(MfpColor.textSecondary).mfpLineHeight(1.6, size: 14)
                    .textSelection(.enabled)
            } else if case .loading = model.licenses {
                ProgressView(T.commonLoading).frame(maxWidth: .infinity)
            } else {
                MfpEmptyState(T.commonNetwork, tone: .danger)
            }
        }
        .modifier(AboutFrame(model: model, title: T.aboutLicenseTitle, back: true))
        .task { if model.licenses.value == nil { await model.loadLicenses() } }
    }
}

/// Screens of the Family stack for the About routes (compact stack and the list-detail pane).
@MainActor @ViewBuilder
func aboutDestination(_ route: Route, model: AboutModel, navigator: any Navigator) -> some View {
    switch route {
    case .familyAboutFaq: AboutFaqView(model: model, navigator: navigator)
    case .familyAboutLicenses: AboutLicensesView(model: model)
    case .familyAboutLicense(let id): AboutLicenseView(model: model, licenseId: id)
    default: AboutView(model: model)
    }
}

/// Texts of each data source (RF-IDF-SOBRE-005 C05): a new source does not compile until it has its name and text.
extension DataSource {
    var name: String {
        switch self {
        case .openFoodFacts: T.aboutOffName
        case .usda: T.aboutUsdaName
        }
    }

    var body: String {
        switch self {
        case .openFoodFacts: T.aboutOffBody
        case .usda: T.aboutUsdaBody
        }
    }
}
