package com.myfamilypal.core.auth

/** App client público do Cognito para o app (ADR-0015): managed login com Google, Authorization Code + PKCE. */
data class CognitoConfig(
    /** Origem do managed login, sem barra final, ex.: `https://mfp-dev-auth.auth.us-east-1.amazoncognito.com`. */
    val domain: String,
    val clientId: String,
    /** `com.myfamilypal.app.dev:/oauth2redirect`. */
    val redirectUri: String,
    val scopes: List<String> = listOf("openid", "email", "profile"),
)
