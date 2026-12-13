package com.myfamilypal.core.auth

/** Public Cognito app client for the app (ADR-0015): managed login with Google, Authorization Code + PKCE. */
data class CognitoConfig(
    /** Managed login origin, without trailing slash, e.g. `https://mfp-dev-auth.auth.us-east-1.amazoncognito.com`. */
    val domain: String,
    val clientId: String,
    /** `com.myfamilypal.app.dev:/oauth2redirect`. */
    val redirectUri: String,
    val scopes: List<String> = listOf("openid", "email", "profile"),
)
