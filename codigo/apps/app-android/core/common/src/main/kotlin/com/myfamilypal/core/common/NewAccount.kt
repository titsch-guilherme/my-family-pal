package com.myfamilypal.core.common

/**
 * The account was created in this run of the app (terms accepted, RF-IDF-AUTH-011) and no read has shown it yet.
 * RegisterUserAccount answers before GetMyContext has the account; while this is set, "Criar sua família" reads again
 * instead of taking "no account" as true and sending the person back to the terms (E2E journey 01 against dev,
 * 2026-12-14: the projection took 9.5 s).
 */
object NewAccount {
    @Volatile var awaitingRead: Boolean = false

    /**
     * Whose account it is (the user of the session that accepted the terms). Someone else who signs in on the same
     * device afterwards has no new account: for them "no account" is true and goes to the terms (review of PR 219).
     */
    @Volatile var userId: String? = null

    fun awaitingReadFor(user: String?): Boolean = awaitingRead && user != null && user == userId
}
