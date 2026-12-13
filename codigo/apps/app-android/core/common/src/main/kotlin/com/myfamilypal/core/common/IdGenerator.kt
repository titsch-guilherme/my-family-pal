package com.myfamilypal.core.common

import java.util.UUID

/** Source of identifiers (correlation, idempotency). Abstracted for deterministic tests. */
fun interface IdGenerator {
    fun newId(): String
}

object RandomUuidGenerator : IdGenerator {
    override fun newId(): String = UUID.randomUUID().toString()
}
