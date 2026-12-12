package com.myfamilypal.core.navigation

/**
 * Onde o app abre e para onde volta quando a sessão muda (RF-IDF-AUTH-001, RF-IDF-AUTH-006). A splash é a do sistema
 * (tema `Theme.MyFamilyPal.Splash`); depois dela:
 * - sem sessão, a introdução;
 * - com sessão, "AccountStart", que decide termos, criar família ou Início (RF-IDF-AUTH-005);
 * - aberto por um link de convite, a tela do convite, que cuida de login, termos e destino (RF-IDF-CONVITE-009).
 */
object MfpLaunch {
    fun start(signedIn: Boolean, deepLink: MfpRoute? = null): MfpRoute =
        deepLink as? MfpRoute.Invite ?: if (signedIn) MfpRoute.AccountStart else MfpRoute.Intro

    /** Sessão encerrada (sair, excluir conta, sessão expirada ou revogada): volta à introdução, exceto na tela de convite. */
    fun afterSessionChange(signedIn: Boolean, top: Any?): MfpRoute? =
        if (!signedIn && top !is MfpRoute.Invite && top != MfpRoute.Intro) MfpRoute.Intro else null
}
