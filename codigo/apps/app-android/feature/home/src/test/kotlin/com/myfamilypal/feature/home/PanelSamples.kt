package com.myfamilypal.feature.home

import com.myfamilypal.feature.home.adapters.inbound.Load
import com.myfamilypal.feature.home.adapters.inbound.PanelUiState
import com.myfamilypal.feature.home.domain.OpenWorkout
import com.myfamilypal.feature.home.domain.SummaryPeriod
import com.myfamilypal.feature.home.domain.panelMembers
import com.myfamilypal.feature.home.domain.panelOrder
import com.myfamilypal.feature.home.domain.withOpenWorkouts
import com.myfamilypal.feature.home.fake.FakePanel
import java.time.LocalDate
import java.time.LocalTime

/** "treinoEmAndamento": Guilherme trains with this device. */
fun openIn(state: String?): OpenWorkout? = OpenWorkout("S-M-GUILHERME", "W-TREINO-A").takeIf { state == "treinoEmAndamento" }

/** The panel of a prototype state (InicioPainel, `?state=`), with everything already read. */
fun panelOf(state: String): PanelUiState {
    val fake = FakePanel(state)
    val today = LocalDate.of(2026, 12, 8)
    val period = SummaryPeriod.of(today)
    val time = when (state) {
        "vazio", "guiaAlimentacao", "guiaSaude" -> LocalTime.of(9, 0)
        "sequenciaZerada" -> LocalTime.of(12, 0)
        "treinoEmAndamento" -> LocalTime.of(18, 20)
        "acimaDaMeta", "feito" -> LocalTime.of(21, 30)
        else -> LocalTime.of(19, 30)
    }
    return PanelUiState(
        me = "M-GUILHERME",
        now = today.atTime(time),
        order = panelOrder(diary = true, menu = true, workouts = true, goals = true),
        members = Load.Ready(panelMembers(fake.members, "M-GUILHERME")),
        menus = Load.Ready(listOf(fake.menu)),
        nutrition = Load.Ready(fake.nutrition(period)),
        health = if (state == "erroSaude") Load.Failed else Load.Ready(fake.health(period).withOpenWorkouts(listOfNotNull(openIn(state)).associateBy { "M-GUILHERME" })),
        keptBest = if (state == "sequenciaZerada") 12 else null,
        celebrating = state == "feito",
    )
}
