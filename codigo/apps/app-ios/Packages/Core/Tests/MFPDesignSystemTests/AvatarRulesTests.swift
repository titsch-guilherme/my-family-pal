import Testing
@testable import MFPDesignSystem

/// Avatar rules shared by Android, iOS and web (05-design/design-system/componentes/3-aprovado/Avatar).
struct AvatarRulesTests {
    @Test func toneMatchesTheWebAvatarToneFor() {
        // Expected values computed with the web implementation (@mfp/ui avatarToneFor), including 32-bit overflow.
        #expect(MfpAvatar.tone(for: "01JFAM0000000000000000ADM1") == 1)
        #expect(MfpAvatar.tone(for: "") == 1)
        let web = "43214321433412341234234123412312341234124123412341341234123423412341231234123412412341234134123412343214321432432143214314321432142143214321321432143243214321431432143214214321432132143214324321432143"
        #expect((0..<200).map { String(MfpAvatar.tone(for: "member-\($0)")) }.joined() == web)
    }

    @Test func initialIsTheFirstLetterUppercased() {
        #expect(MfpAvatar.initial("  guilherme") == "G")
        #expect(MfpAvatar.initial(" ") == "?")
    }
}
