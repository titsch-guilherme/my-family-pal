import Foundation

/// The YouTube link the family keeps in an exercise, of the library or its own (RF-SAU-EXERCICIO-007).
public struct ExerciseVideo: Equatable, Sendable {
    public let url: String
    public let addedBy: String
    public let addedAt: Date
    public init(url: String, addedBy: String, addedAt: Date) { self.url = url; self.addedBy = addedBy; self.addedAt = addedAt }
}

/// What only the family knows of an exercise, which the library list does not bring: who created it (nil in the ones of the
/// library) and its video.
public struct ExerciseFamilySide: Equatable, Sendable {
    public let createdBy: String?
    public let video: ExerciseVideo?
    public init(createdBy: String?, video: ExerciseVideo?) { self.createdBy = createdBy; self.video = video }
}

/// "Vídeo da família" of the detail. `addedBy` is the name of who added it, or nil when that person left the family; only
/// adults change it (`canChange`, RN-SAU-EXERCICIO-009).
public struct FamilyVideo: Equatable, Sendable {
    public let video: ExerciseVideo?
    public let addedBy: String?
    public let canChange: Bool

    /// nil when there is no card to show: a dependent without a video.
    init?(_ video: ExerciseVideo?, members: [HealthMember], viewer: Viewer) {
        if video == nil, !viewer.isAdult { return nil }
        self.video = video
        addedBy = video.flatMap { v in members.first { $0.id == v.addedBy }?.name }
        canChange = viewer.isAdult
    }
}

/// Which links the video accepts and the one form kept (RN-SAU-EXERCICIO-009): the same rule as
/// `codigo/contratos/health/video-link.ts`, so the app refuses what servico-saude refuses, before sending.
public enum VideoLink {
    /// As the person pastes it.
    public static let maxLength = 200

    private static let youtube: Set = ["youtube.com", "www.youtube.com", "m.youtube.com"]
    private static let short: Set = ["youtu.be", "www.youtu.be", "m.youtu.be"]

    /// `https://youtu.be/<id>` of an accepted link, or nil. The other parameters are dropped: they carry who shared it.
    public static func normalize(_ text: String) -> String? {
        let link = text.trimmingCharacters(in: .whitespacesAndNewlines)
        guard link.count <= maxLength, let parts = URLComponents(string: link), parts.scheme?.lowercased() == "https",
              parts.port == nil, parts.user == nil, parts.password == nil,
              let id = videoId(parts), id.wholeMatch(of: /[A-Za-z0-9_\-]{11}/) != nil else { return nil }
        return "https://youtu.be/\(id)"
    }

    private static func videoId(_ parts: URLComponents) -> String? {
        let host = parts.host?.lowercased() ?? ""
        let path = parts.percentEncodedPath.split(separator: "/").map(String.init)
        if short.contains(host) { return path.count == 1 ? path[0] : nil }
        guard youtube.contains(host) else { return nil }
        if path == ["watch"] { return parts.queryItems?.first { $0.name == "v" }?.value }
        return path.count == 2 && path[0] == "shorts" ? path[1] : nil
    }
}
