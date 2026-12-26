package com.myfamilypal.feature.workouts

import androidx.compose.ui.test.junit4.createComposeRule
import com.myfamilypal.core.common.MfpError
import com.myfamilypal.feature.workouts.application.ExerciseUseCases
import com.myfamilypal.feature.workouts.domain.ExerciseVideo
import com.myfamilypal.feature.workouts.domain.VideoLink
import com.myfamilypal.feature.workouts.fake.FakeHealthStore.Companion.GUILHERME
import com.myfamilypal.feature.workouts.fake.FakeHealthStore.Companion.MARINA
import com.myfamilypal.feature.workouts.fake.FakeHealthStore.Companion.PULLOVER
import com.myfamilypal.feature.workouts.fake.FakeHealthStore.Companion.THEO
import kotlinx.coroutines.test.runTest
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config
import org.robolectric.annotation.GraphicsMode
import java.time.LocalDate
import kotlin.test.assertEquals
import kotlin.test.assertIs
import kotlin.test.assertNull

/** RF-SAU-EXERCICIO-007, mocked layer (DEC-261): the family's video in the exercise detail. C06 is in SessionScreenTest. */
@RunWith(RobolectricTestRunner::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(sdk = [36], qualifiers = "pt-rBR-w390dp-h2400dp")
class RfSauExercicio007Test {
    @get:Rule val compose = createComposeRule()
    private val world = HealthWorld()
    private val x by lazy { LibraryScreens(compose, world) }
    private val url = "https://youtu.be/abc123XYZ_0"

    private fun saved(by: String = GUILHERME) { world.store.videos[PULLOVER] = ExerciseVideo(url, by, LocalDate.of(2026, 12, 7)) }

    @Test
    fun `(RF-SAU-EXERCICIO-007) C01 Adicionar o vídeo`() {
        x.detail(PULLOVER, GUILHERME)
        x.sees("Vídeo da família", "Guarde o link de um vídeo do YouTube que mostra a execução. Só a sua família vê.")
        x.tap("Adicionar vídeo")
        x.sees("Vídeo de execução")
        x.fill("Link do YouTube", url)
        x.tap("Salvar")
        x.sees("youtu.be/abc123XYZ_0 · adicionado por Guilherme em 8 de dez.", "Ver vídeo", "Abre no YouTube, fora do app. Só a sua família vê este link.")
        x.doesNotSee("Vídeo de execução", "Adicionar vídeo")
    }

    @Test
    fun `(RF-SAU-EXERCICIO-007) C01 O link e a data sem o nome de quem saiu da família`() {
        saved(by = "who-left")
        x.detail(PULLOVER, GUILHERME)
        x.sees("youtu.be/abc123XYZ_0 · adicionado em 7 de dez.")
    }

    @Test
    fun `(RF-SAU-EXERCICIO-007) C01 Salvar que falha mantém a folha aberta`() {
        x.detail(PULLOVER, GUILHERME)
        x.tap("Adicionar vídeo")
        x.fill("Link do YouTube", url)
        world.store.videoFailure = MfpError.Network()
        x.tap("Salvar")
        x.sees("Vídeo de execução", "Não foi possível mudar o vídeo. Tente de novo.")
        x.tap("Salvar")
        assertEquals(url, world.store.videos[PULLOVER]?.url, "the link was still in the field")
        x.doesNotSee("Vídeo de execução")
    }

    @Test
    fun `(RF-SAU-EXERCICIO-007) C03 Link que não é do YouTube`() {
        x.detail(PULLOVER, GUILHERME)
        x.tap("Adicionar vídeo")
        x.fill("Link do YouTube", "https://example.com/video")
        x.tap("Salvar")
        x.sees("Vídeo de execução", "Use um link do YouTube.")
        assertNull(world.store.videos[PULLOVER], "nothing is saved")
        x.fill("Link do YouTube", "https://youtu.be/abc")
        x.doesNotSee("Use um link do YouTube.")
    }

    @Test
    fun `(RF-SAU-EXERCICIO-007) C04 Abrir o vídeo`() {
        saved()
        x.detail(PULLOVER, GUILHERME)
        assertEquals(emptyList(), x.opened, "nothing of YouTube before the tap")
        x.tap("Ver vídeo")
        assertEquals(listOf(url), x.opened)
    }

    @Test
    fun `(RF-SAU-EXERCICIO-007) C05 Trocar ou tirar o vídeo`() {
        saved()
        world.signInAs(MARINA)
        x.detail(PULLOVER, MARINA)
        x.tap("Trocar vídeo")
        x.fill("Link do YouTube", "https://www.youtube.com/watch?v=zzz123XYZ_9&t=10s")
        x.tap("Salvar")
        x.sees("youtu.be/zzz123XYZ_9 · adicionado por Marina em 8 de dez.")
        world.store.videoFailure = MfpError.Network()
        x.tap("Tirar vídeo")
        x.sees("Não foi possível mudar o vídeo. Tente de novo.", "Ver vídeo")
        x.tap("Tirar vídeo")
        assertNull(world.store.videos[PULLOVER])
        x.sees("Adicionar vídeo")
        x.doesNotSee("Ver vídeo")
    }

    /** The service keeps who added it and when: the screen cannot say otherwise until the next reading. */
    @Test
    fun `(RF-SAU-EXERCICIO-007) C05 O mesmo link de novo mantém quem o adicionou`() {
        saved(by = MARINA)
        x.detail(PULLOVER, GUILHERME)
        x.tap("Trocar vídeo")
        x.fill("Link do YouTube", "$url?si=who-shared")
        x.tap("Salvar")
        x.doesNotSee("Vídeo de execução")
        x.sees("youtu.be/abc123XYZ_0 · adicionado por Marina em 7 de dez.")
    }

    /** RN-SAU-EXERCICIO-009: a dependent with an account only watches it, and sees no card without a video. */
    @Test
    fun `(RF-SAU-EXERCICIO-007) C05 O dependente só assiste`() {
        world.signInAs(THEO)
        x.detail(PULLOVER, THEO)
        x.doesNotSee("Vídeo da família")
        saved()
        x.detail(PULLOVER, THEO)
        x.sees("Ver vídeo")
        x.doesNotSee("Trocar vídeo", "Tirar vídeo")
        runTest { assertEquals(ExerciseUseCases.FORBIDDEN, assertIs<MfpError.Forbidden>(world.exercises.setVideo(PULLOVER, null).failed()).code) }
    }

    /** The same rule as `codigo/contratos/health/video-link.ts` (RN-SAU-EXERCICIO-009). */
    @Test
    fun `(RF-SAU-EXERCICIO-007) C03 Links aceitos e recusados`() {
        listOf(
            url, "  $url  ", "$url?si=who-shared", "https://www.youtu.be/abc123XYZ_0/", "HTTPS://YouTu.be/abc123XYZ_0",
            "https://youtube.com/watch?v=abc123XYZ_0", "https://m.youtube.com/watch?t=9&v=abc123XYZ_0", "https://www.youtube.com/shorts/abc123XYZ_0?feature=share",
        ).forEach { assertEquals(url, VideoLink.normalize(it), it) }
        listOf(
            "", "abc123XYZ_0", "http://youtu.be/abc123XYZ_0", "https://youtu.be/abc", "https://youtu.be/abc123XYZ_0/x", "https://youtu.be:8443/abc123XYZ_0",
            "https://me:pw@youtu.be/abc123XYZ_0", "https://youtube.com.example.com/watch?v=abc123XYZ_0", "https://www.youtube.com/embed/abc123XYZ_0",
            "https://www.youtube.com/watch", "https://example.com/video", "https://youtu.be/abc 23XYZ_0", "$url?x=" + "a".repeat(200),
        ).forEach { assertNull(VideoLink.normalize(it), it) }
    }
}
