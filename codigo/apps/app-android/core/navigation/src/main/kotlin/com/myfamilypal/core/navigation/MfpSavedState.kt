package com.myfamilypal.core.navigation

import androidx.navigation3.runtime.NavKey
import androidx.savedstate.serialization.SavedStateConfiguration
import kotlinx.serialization.modules.SerializersModule
import kotlinx.serialization.modules.polymorphic
import kotlinx.serialization.modules.subclass

/**
 * Todas as rotas como subtipos de [NavKey], para salvar/restaurar a pilha. Uma rota de [MfpRoute] fora desta lista
 * derruba o app na primeira vez que a pilha é salva; `MfpSavedStateTest` confere a lista contra a classe selada.
 */
val mfpNavKeys = SerializersModule {
    polymorphic(NavKey::class) {
        subclass(MfpRoute.Home::class)
        subclass(MfpRoute.Intro::class)
        subclass(MfpRoute.AccountStart::class)
        subclass(MfpRoute.AccountTerms::class)
        subclass(MfpRoute.Account::class)
        subclass(MfpRoute.Family::class)
        subclass(MfpRoute.FamilyCreate::class)
        subclass(MfpRoute.FamilyAdd::class)
        subclass(MfpRoute.FamilyMember::class)
        subclass(MfpRoute.FamilyAbout::class)
        subclass(MfpRoute.FamilyAboutFaq::class)
        subclass(MfpRoute.FamilyAboutLicenses::class)
        subclass(MfpRoute.FamilyAboutLicense::class)
        subclass(MfpRoute.Foods::class)
        subclass(MfpRoute.Recipes::class)
        subclass(MfpRoute.Menu::class)
        subclass(MfpRoute.Workouts::class)
        subclass(MfpRoute.Goals::class)
        subclass(MfpRoute.Measurements::class)
        subclass(MfpRoute.ExerciseLibrary::class)
        subclass(MfpRoute.ExerciseDetail::class)
        subclass(MfpRoute.ExerciseHistory::class)
        subclass(MfpRoute.ExerciseCreate::class)
        subclass(MfpRoute.WorkoutEdit::class)
        subclass(MfpRoute.WorkoutSession::class)
        subclass(MfpRoute.WorkoutSummary::class)
        subclass(MfpRoute.MemberGoals::class)
        subclass(MfpRoute.GoalDetail::class)
        subclass(MfpRoute.MeasureDetail::class)
        subclass(MfpRoute.BodyAssessment::class)
        subclass(MfpRoute.NavigationSettings::class)
        subclass(MfpRoute.Assistant::class)
        subclass(MfpRoute.Invite::class)
    }
}

/** Configuração para salvar/restaurar a pilha (rotação, processo morto). */
val mfpSavedStateConfiguration = SavedStateConfiguration {
    serializersModule = mfpNavKeys
}
