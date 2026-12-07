package com.myfamilypal.core.common

import java.util.UUID

/** Origem de identificadores (correlação, idempotência). Abstraída para testes determinísticos. */
fun interface IdGenerator {
    fun newId(): String
}

object RandomUuidGenerator : IdGenerator {
    override fun newId(): String = UUID.randomUUID().toString()
}
