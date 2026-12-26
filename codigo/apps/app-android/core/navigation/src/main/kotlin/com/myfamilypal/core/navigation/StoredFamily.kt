package com.myfamilypal.core.navigation

/**
 * What the device keeps of the signed-in account's family. Without a connection the account cannot ask the service who
 * the person is: the app opens on Home with the stored family (DIV-2210) and "Seu perfil" with the stored profile
 * (RF-APP-DADOS-003, DIV-2166).
 */
interface StoredFamily {
    suspend fun exists(): Boolean

    /** The person's own member, or `null` when their profile never opened here. */
    suspend fun ownProfileId(): String?

    /** The service said the account has no family: what is stored is no longer the person's. */
    suspend fun forget()

    /** Nothing stored. */
    object None : StoredFamily {
        override suspend fun exists() = false
        override suspend fun ownProfileId(): String? = null
        override suspend fun forget() = Unit
    }
}
