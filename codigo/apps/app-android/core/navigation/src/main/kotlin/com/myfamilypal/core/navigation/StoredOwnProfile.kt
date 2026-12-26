package com.myfamilypal.core.navigation

/**
 * The own profile stored on the device. Without a connection the account cannot ask the service who the person is, and
 * opens this profile instead (RF-APP-DADOS-003, DIV-2166).
 */
interface StoredOwnProfile {
    /** The member of the signed-in account, or `null` when their profile never opened here. */
    suspend fun memberId(): String?

    /** The service said the account has no family: what is stored is no longer the person's. */
    suspend fun forget()

    /** Nothing stored. */
    object None : StoredOwnProfile {
        override suspend fun memberId(): String? = null
        override suspend fun forget() = Unit
    }
}
