import MFPDesignSystem
import SwiftUI

/// "Vídeo da família" of the exercise detail (RF-SAU-EXERCICIO-007): the YouTube link the family keeps. It opens outside
/// the app, and nothing of YouTube (player, thumbnail, title) is loaded here (RN-SAU-EXERCICIO-009, RNF-PRIV-004).
struct ExerciseVideoCard: View {
    let family: FamilyVideo
    let busy: Bool
    let onWatch: (URL) -> Void
    let onEdit: () -> Void
    let onRemove: () -> Void

    var body: some View {
        MfpCard {
            VStack(alignment: .leading, spacing: MfpSpace.s2) {
                Text(T.exercisesFamilyVideo).font(MfpFont.title).foregroundStyle(MfpColor.textPrimary).accessibilityAddTraits(.isHeader)
                if let video = family.video {
                    Text(T.healthJoinDot(video.url.replacing("https://", with: ""), added(video)))
                        .font(MfpFont.meta).foregroundStyle(MfpColor.textSecondary).mfpLineHeight(1.4, size: 13)
                        .fixedSize(horizontal: false, vertical: true)
                } else {
                    note(T.exercisesVideoIntro)
                }
                MfpCluster(spacing: MfpSpace.s2) { buttons }
                if family.video != nil { note(T.exercisesVideoOutside) }
            }
            .frame(maxWidth: .infinity, alignment: .leading)
        }
    }

    @ViewBuilder private var buttons: some View {
        if let video = family.video {
            MfpButton(T.exercisesWatchVideo, size: .small, glyph: HealthGlyph.external, fullWidth: false) {
                if let url = URL(string: video.url) { onWatch(url) }
            }
            if family.canChange {
                MfpButton(T.exercisesChangeVideo, variant: .outline, size: .small, fullWidth: false, action: onEdit)
                MfpButton(T.exercisesRemoveVideo, variant: .text, busy: busy, size: .small, fullWidth: false, action: onRemove)
            }
        } else {
            MfpButton(T.exercisesAddVideo, variant: .outline, size: .small, fullWidth: false, action: onEdit)
        }
    }

    private func added(_ video: ExerciseVideo) -> String {
        let date = Fmt.mediumDate(video.addedAt)
        return family.addedBy.map { T.exercisesVideoAddedBy($0, date) } ?? T.exercisesVideoAddedOn(date)
    }

    private func note(_ text: String) -> some View {
        Text(text).font(MfpFont.sans(14, .subheadline)).foregroundStyle(MfpColor.textSecondary).mfpLineHeight(1.45, size: 14)
            .fixedSize(horizontal: false, vertical: true)
    }
}

/// BibliotecaExercicios · adicionarVideo and videoInvalido: the link, checked before anything is sent.
struct ExerciseVideoSheet: View {
    @Bindable var model: ExerciseModel

    var body: some View {
        MfpContainedSheet(T.exercisesVideoTitle, closeLabel: T.commonClose, busy: model.videoBusy, unsaved: !model.videoLink.isEmpty,
                          onDismiss: { model.closeVideo() }) {
            VStack(alignment: .leading, spacing: MfpSpace.s4) {
                // A sheet does not close on an error: it says it inside.
                if model.videoFailed { MfpBanner(T.exercisesVideoFailed, tone: .danger) }
                MfpField(T.exercisesVideoLink, text: $model.videoLink, help: T.exercisesVideoLinkHelp,
                         error: model.videoInvalid ? T.exercisesVideoLinkInvalid : nil, placeholder: T.exercisesVideoLinkPlaceholder,
                         maxLength: VideoLink.maxLength, onSubmit: save)
                MfpButton(T.commonSave, busy: model.videoBusy, large: true, action: save)
            }
            .padding(.horizontal, MfpSpace.s5).padding(.vertical, MfpSpace.s2)
        }
    }

    private func save() { Task { await model.saveVideo() } }
}
