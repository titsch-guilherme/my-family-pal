package com.myfamilypal.core.navigation

/**
 * What the device keeps of the signed-in account's family. Without a connection the account cannot ask the service who
 * the person is: the app opens on Home with the stored family (DIV-2210) and "Seu perfil" with the stored profile
 * (RF-APP-DADOS-003, DIV-2166).
 */
interface StoredFamily {
    /**
     * The last read of the account had a family and no new terms to accept. It does not mean its data, or the own
     * profile, is stored.
     */
    suspend fun exists(): Boolean

    /**
     * The service said the account is in a family. [mayOpen] is `false` with new terms to accept: the app does not open
     * offline past them (RF-IDF-AUTH-011 C03), and what is stored of the family stays.
     */
    suspend fun remember(mayOpen: Boolean)

    /** The person's own member, or `null` when their profile never opened here. */
    suspend fun ownProfileId(): String?

    /** The service said the account has no family: what was stored of one leaves. */
    suspend fun forget()

    /** Nothing stored. */
    object None : StoredFamily {
        override suspend fun exists() = false
        override suspend fun remember(mayOpen: Boolean) = Unit
        override suspend fun ownProfileId(): String? = null
        override suspend fun forget() = Unit
    }
}
