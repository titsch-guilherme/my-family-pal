package com.myfamilypal.feature.onboarding.domain

/** The record of this installation (ADR-0091 item 3). It holds nothing about the person, and signing out keeps it. */
interface SeenStore {
    suspend fun read(): Seen

    /** Adds to the record; a revision already recorded never goes down. Never fails: see RF-ONB-REGISTRO-001 C05. */
    suspend fun record(change: Seen)
}
