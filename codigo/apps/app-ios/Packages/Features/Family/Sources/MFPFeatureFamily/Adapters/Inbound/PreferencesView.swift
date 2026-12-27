import MFPDesignSystem
import MFPNavigation
import SwiftUI
#if canImport(UIKit)
import UIKit
#endif

// Preferências (TELA-IDF-PREFERENCIAS, r27 and r28 of module 01; IDF-P-25, -26 and -28): the preferences of the account
// that uses the app, valid on all its devices and for everything it sees. The adult opens it from the own profile; the
// dependent with a linked account, from the Family tab. Prototype 05-design/telas/3-aprovado/identidade-e-familia/Preferencias,
// state `iphone`: Language shows the language in use and opens the app's page in the system Settings, the only place
// where iOS lets an app's language change (RN-IDF-MEMBRO-016). Units are saved as they are picked, with no save button
// (ADR-0042 preference pattern, through the member preferences of MFPNavigation; ADR-0070, ADR-0082), and so is the rest
// end sound (RF-SAU-EXECUCAO-014, r31): picking one plays it once.

/// Who sees Preferências: the adult, the dependent with a linked account (a note, no family action) or someone without
/// a family (no "Personalizar navegação", which depends on the family's tabs).
@Observable @MainActor
final class PreferencesModel {
    private(set) var dependent = false
    private(set) var hasFamily = true
    /// The adult's own training defaults (RF-SAU-TREINO-019); nil for the dependent, whose guardian changes them, and without a family.
    private(set) var training: TrainingDefaultsModel?
    private let useCases: FamilyUseCases?
    private let env: FamilyDataEnvironment?

    init(useCases: FamilyUseCases?, env: FamilyDataEnvironment?) { self.useCases = useCases; self.env = env }

    /// What the device has, then the service (a failure keeps what is on screen).
    func load() async {
        if let snap = await env?.read() { apply(snap.data) }
        guard let useCases else { return }
        guard let data = try? await useCases.loadFamily() else { return }
        apply(data)
        await training?.load()
    }

    private func apply(_ data: FamilyData?) {
        hasFamily = data != nil
        dependent = data?.viewer.isDependent ?? false
        guard let viewer = data?.viewer, !viewer.isDependent else { training = nil; return }
        if training?.memberId != viewer.memberId || training?.familyId != viewer.familyId {
            training = TrainingDefaultsModel(useCases: useCases, familyId: viewer.familyId, memberId: viewer.memberId)
        }
    }

    /// Fixed state, for the capture tests.
    static func fixed(dependent: Bool = false, hasFamily: Bool = true, training: TrainingDefaultsModel? = nil) -> PreferencesModel {
        let model = PreferencesModel(useCases: nil, env: nil)
        model.dependent = dependent
        model.hasFamily = hasFamily
        model.training = training
        return model
    }
}

/// Texts of the language and units, from the account preferences and the system language (RN-IDF-MEMBRO-015 to -018).
enum PreferencesText {
    static func name(_ language: AppLanguage) -> String {
        language == .portuguese ? T.preferencesLanguagePortuguese : T.preferencesLanguageEnglish
    }

    /// Language row on the iPhone: the language in use and where it is changed (IDF-P-26).
    static func languageMeta(system: AppLanguage) -> String { T.preferencesLanguageOpensSettings(name(system)) }

    static func unitsMeta(_ units: UnitChoice) -> String {
        switch units.system {
        case .international: T.preferencesUnitsInternationalSummary
        case .imperial: T.preferencesUnitsImperialSummary
        case nil: T.preferencesUnitsCustomSummary
        }
    }

    static func soundName(_ sound: RestSound) -> String {
        sound == .low ? T.preferencesRestSoundLow : T.preferencesRestSoundClassic
    }
}

/// Line between two rows, drawn over the next one: in the CSS the 1 px border is part of the row's 64 px.
private struct PreferencesDivider: View {
    var body: some View { MfpListDivider().padding(.bottom, -1).zIndex(1) }
}

/// Link-out icon of the Language row on the iPhone (prototype Preferencias, `iphone`).
private let externalGlyph = "M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"

struct PreferencesView: View {
    @State var model: PreferencesModel
    let preferences: MemberPreferencesStore
    let navigator: any Navigator
    /// The system language the app runs in (the tests fix it).
    var systemLanguage: AppLanguage = .of()
    /// In the list-detail pane (≥ 840 pt): the TopBar's back closes the pane (back to the own profile).
    var onBack: (() -> Void)? = nil
    /// Units sheet open (capture tests can open it already open).
    @State var unitsOpen = false
    /// Rest end sound sheet open (capture tests can open it already open).
    @State var soundOpen = false
    /// Plays the sound just picked (RF-SAU-EXECUCAO-014 C02); tests record it instead.
    var playRestSound: @MainActor (RestSound) -> Void = { MfpRestSoundPlayer.play(fileName: $0.fileName) }
    @State var trainingOpen = false
    @Environment(\.openURL) private var openURL

    private var units: UnitChoice {
        UnitChoice.effective(preferences.preferences.units?.value ?? nil, language: systemLanguage)
    }

    private var restSound: RestSound { preferences.preferences.restSound?.value ?? nil ?? .classic }

    var body: some View {
        // mfp-screen__body with gap 16 in the centered 720 pt column: subtitle, the divided list and the dependent's note.
        MfpScreen(spacing: MfpSpace.s4) {
            Text(T.preferencesSubtitle).font(MfpFont.bodySm).foregroundStyle(MfpColor.textSecondary).mfpLineHeight(1.45, size: 14)
            VStack(spacing: 0) {
                Button(action: openSettings) {
                    MfpListItem(T.preferencesLanguage, meta: PreferencesText.languageMeta(system: systemLanguage), divided: true) {
                        EmptyView()
                    } trailing: {
                        StrokeGlyph(externalGlyph).frame(width: 20, height: 20).foregroundStyle(MfpColor.textSecondary)
                            .accessibilityHidden(true)
                    }
                }
                .buttonStyle(.plain)
                .accessibilityAddTraits(.isLink)
                PreferencesDivider()
                Button { unitsOpen = true } label: {
                    MfpListItem(T.preferencesUnits, meta: PreferencesText.unitsMeta(units), divided: true, chevron: true)
                }
                .buttonStyle(.plain)
                PreferencesDivider()
                Button { soundOpen = true } label: {
                    MfpListItem(T.preferencesRestSound, meta: PreferencesText.soundName(restSound), divided: true, chevron: true)
                }
                .buttonStyle(.plain)
                if model.hasFamily {
                    PreferencesDivider()
                    Button { navigator.go(to: .navigationSettings) } label: {
                        MfpListItem(T.navigationCustomize, meta: T.preferencesNavigationMeta, divided: true, chevron: true)
                    }
                    .buttonStyle(.plain)
                }
                if let training = model.training {
                    MfpListDivider()
                    Button { training.open(); trainingOpen = true } label: {
                        MfpListItem(T.preferencesTraining, meta: training.meta, divided: true, chevron: true)
                    }
                    .buttonStyle(.plain)
                }
            }
            .mfpDividedList()
            .accessibilityElement(children: .contain)
            .accessibilityLabel(T.preferencesTitle)
            if model.dependent {
                Text(T.preferencesDependentNote).font(MfpFont.sans(12, .caption, .regular)).foregroundStyle(MfpColor.textSecondary)
                    .mfpLineHeight(1.5, size: 12)
            }
        }
        .modifier(PreferencesTopBar(onBack: onBack))
        .task { await model.load() }
        .mfpSheet(isPresented: unitsOpen) {
            UnitsSheet(units: units, onPick: { preferences.update(units: .set($0)) }, onClose: { unitsOpen = false })
        }
        .mfpSheet(isPresented: soundOpen) {
            RestSoundSheet(sound: restSound, onPick: pickRestSound, onClose: { soundOpen = false })
        }
        .mfpSheet(item: trainingOpen ? model.training : nil) { training in
            TrainingDefaultsSheet(model: training, onClose: { trainingOpen = false })
        }
    }

    /// RF-SAU-EXECUCAO-014 C02: the sound picked plays once and goes to the account at once.
    func pickRestSound(_ sound: RestSound) {
        playRestSound(sound)
        preferences.update(restSound: .set(sound))
    }

    /// RF-IDF-MEMBRO-011 C03: the app's page in the system Settings, where its language is chosen.
    private func openSettings() {
        #if canImport(UIKit)
        if let url = URL(string: UIApplication.openSettingsURLString) { openURL(url) }
        #endif
    }
}

/// TopBar with the back: the stack's own, or the pane's (`onBack`).
private struct PreferencesTopBar: ViewModifier {
    let onBack: (() -> Void)?
    func body(content: Content) -> some View {
        if let onBack {
            content.safeAreaInset(edge: .top, spacing: 0) { MfpTopBar(T.preferencesTitle, backLabel: T.commonBack, onBack: onBack) }
        } else {
            content.mfpTopBar(T.preferencesTitle, backLabel: T.commonBack).mfpHidesTabBarOnPhone()
        }
    }
}

/// Units (RF-IDF-MEMBRO-012 C02, C03): Internacional, Imperial (EUA) or one unit per type of measure. Each pick is saved
/// at once; the stored values never change (RN-IDF-MEMBRO-019).
struct UnitsSheet: View {
    let units: UnitChoice
    let onPick: (UnitChoice) -> Void
    let onClose: () -> Void
    /// "Personalizar por tipo de medida" chosen while the units still match a simple system.
    @State var granular: Bool

    init(units: UnitChoice, granular: Bool? = nil, onPick: @escaping (UnitChoice) -> Void, onClose: @escaping () -> Void) {
        self.units = units; self.onPick = onPick; self.onClose = onClose
        _granular = State(initialValue: granular ?? (units.system == nil))
    }

    private var showsGranular: Bool { granular || units.system == nil }

    private func radio(_ title: String, _ detail: String, on: Bool, pick: @escaping () -> Void) -> some View {
        MfpCheckbox(title, isOn: Binding(get: { on }, set: { if $0 { pick() } }), description: detail, card: true)
            .accessibilityAddTraits(on ? .isSelected : [])
    }

    var body: some View {
        // Each pick is already saved: nothing to lose when it closes (RN-APP-TELA-006).
        MfpContainedSheet(T.preferencesUnits, closeLabel: T.commonClose, onDismiss: onClose) {
            VStack(alignment: .leading, spacing: MfpSpace.s4) {
                // .mfp-sheet__body: 15/1.5.
                Text(T.preferencesUnitsBody).font(MfpFont.sans(15, .body)).foregroundStyle(MfpColor.textSecondary).mfpLineHeight(1.5, size: 15)
                VStack(spacing: MfpSpace.s2) {
                    radio(T.preferencesUnitsInternational, T.preferencesUnitsInternationalDetail,
                          on: !showsGranular && units.system == .international) { granular = false; onPick(.international) }
                    radio(T.preferencesUnitsImperial, T.preferencesUnitsImperialDetail,
                          on: !showsGranular && units.system == .imperial) { granular = false; onPick(.imperial) }
                    radio(T.preferencesUnitsCustom, T.preferencesUnitsCustomDetail, on: showsGranular) { granular = true }
                }
                if showsGranular {
                    VStack(alignment: .leading, spacing: MfpSpace.s3) {
                        group(T.preferencesUnitsBodyWeight, UnitChoice.Mass.allCases.map(\.rawValue),
                              selected: UnitChoice.Mass.allCases.firstIndex(of: units.bodyWeight) ?? 0) {
                            var next = units; next.bodyWeight = UnitChoice.Mass.allCases[$0]; onPick(next)
                        }
                        group(T.preferencesUnitsBodyMeasures, UnitChoice.Length.allCases.map(\.rawValue),
                              selected: UnitChoice.Length.allCases.firstIndex(of: units.bodyMeasures) ?? 0) {
                            var next = units; next.bodyMeasures = UnitChoice.Length.allCases[$0]; onPick(next)
                        }
                        group(T.preferencesUnitsTrainingLoad, UnitChoice.Mass.allCases.map(\.rawValue),
                              selected: UnitChoice.Mass.allCases.firstIndex(of: units.trainingLoad) ?? 0) {
                            var next = units; next.trainingLoad = UnitChoice.Mass.allCases[$0]; onPick(next)
                        }
                        group(T.preferencesUnitsFood, ["g, ml", "oz, fl oz"],
                              selected: UnitChoice.Food.allCases.firstIndex(of: units.food) ?? 0) {
                            var next = units; next.food = UnitChoice.Food.allCases[$0]; onPick(next)
                        }
                        Text(T.preferencesUnitsFixedNote).font(MfpFont.sans(12, .caption, .regular))
                            .foregroundStyle(MfpColor.textSecondary).mfpLineHeight(1.5, size: 12)
                    }
                }
            }
            .padding(.horizontal, MfpSpace.s5)
            .padding(.top, MfpSpace.s2)  // the sheet adds its own 24 pt below the content
        }
    }

    private func group(_ label: String, _ options: [String], selected: Int, pick: @escaping (Int) -> Void) -> some View {
        VStack(alignment: .leading, spacing: 6) {
            Text(label).font(MfpFont.label).foregroundStyle(MfpColor.textPrimary).mfpLineHeight(1.3, size: 13)  // .mfp-field__label
            MfpSegmentedControl(label, options: options, selected: selected, onSelect: pick)
        }
    }
}

/// Rest end sound (RF-SAU-EXECUCAO-014 C01, C02): Clássico (the default) or Grave. Each pick plays once and is saved at once.
struct RestSoundSheet: View {
    let sound: RestSound
    let onPick: (RestSound) -> Void
    let onClose: () -> Void

    var body: some View {
        MfpContainedSheet(T.preferencesRestSound, closeLabel: T.commonClose, onDismiss: onClose) {
            VStack(alignment: .leading, spacing: MfpSpace.s4) {
                // .mfp-sheet__body: 15/1.5.
                Text(T.preferencesRestSoundBody).font(MfpFont.sans(15, .body)).foregroundStyle(MfpColor.textSecondary).mfpLineHeight(1.5, size: 15)
                VStack(spacing: MfpSpace.s2) {
                    ForEach([(RestSound.classic, T.preferencesRestSoundClassicDetail), (.low, T.preferencesRestSoundLowDetail)], id: \.0) { item in
                        MfpCheckbox(PreferencesText.soundName(item.0), isOn: Binding(get: { sound == item.0 }, set: { if $0 { onPick(item.0) } }),
                                    description: item.1, card: true)
                            .accessibilityAddTraits(sound == item.0 ? .isSelected : [])
                    }
                }
                // A description of two lines keeps both when the sheet measures itself.
                .fixedSize(horizontal: false, vertical: true)
            }
            .padding(.horizontal, MfpSpace.s5)
            .padding(.top, MfpSpace.s2)  // the sheet adds its own 24 pt below the content
        }
    }
}

/// "Preferências" entry: on the own profile (adult) and, for the dependent with a linked account, in the Family tab.
struct PreferencesEntry: View {
    var meta: String = T.preferencesEntryMeta
    var body: some View { MfpListItem(T.preferencesTitle, meta: meta, chevron: true) }
}
