package com.myfamilypal.feature.onboarding.adapters.outbound

import androidx.datastore.core.DataStore
import androidx.datastore.core.Serializer
import com.myfamilypal.feature.onboarding.domain.Seen
import com.myfamilypal.feature.onboarding.domain.SeenStore
import com.myfamilypal.feature.onboarding.domain.mergeSeen
import java.io.IOException
import java.io.InputStream
import java.io.OutputStream
import kotlinx.coroutines.flow.first
import kotlinx.coroutines.sync.Mutex
import kotlinx.coroutines.sync.withLock
import kotlinx.serialization.SerializationException
import kotlinx.serialization.json.Json
import kotlinx.serialization.json.JsonObject
import kotlinx.serialization.json.JsonPrimitive
import kotlinx.serialization.json.buildJsonObject
import kotlinx.serialization.json.intOrNull
import kotlinx.serialization.json.put

/**
 * The record in its own DataStore, a small JSON file: `{"version":1,"seen":{"nutrition":2}}` (ADR-0091 item 3). The
 * manifest keeps the files of the app out of the backup and of the transfer to another device.
 */
class DataStoreSeenStore(private val file: DataStore<Seen>) : SeenStore {
    /** What could not be written still counts until the app closes (RF-ONB-REGISTRO-001 C05). */
    @Volatile private var unsaved: Seen = emptyMap()
    private val writing = Mutex()

    override suspend fun read(): Seen = mergeSeen(
        try {
            file.data.first()
        } catch (_: IOException) {
            emptyMap()
        },
        unsaved,
    )

    override suspend fun record(change: Seen) {
        if (change.isEmpty()) return
        writing.withLock {
            unsaved = mergeSeen(unsaved, change)
            try {
                file.updateData { mergeSeen(it, unsaved) }
                unsaved = emptyMap()
            } catch (_: IOException) {
                // Kept in `unsaved`.
            }
        }
    }

    companion object {
        const val FILE_NAME = "onboarding_seen.json"
    }
}

object SeenSerializer : Serializer<Seen> {
    private const val FORMAT_VERSION = 1

    override val defaultValue: Seen = emptyMap()

    /** A damaged file, or one of another format, is a record with nothing seen. */
    override suspend fun readFrom(input: InputStream): Seen = try {
        val record = Json.parseToJsonElement(input.readBytes().decodeToString()) as? JsonObject
        val seen = record?.get("seen") as? JsonObject
        if (record?.get("version") != JsonPrimitive(FORMAT_VERSION) || seen == null) defaultValue
        else seen.mapNotNull { (id, value) -> revisionOf(value as? JsonPrimitive)?.let { id to it } }.toMap()
    } catch (_: SerializationException) {
        defaultValue
    }

    override suspend fun writeTo(t: Seen, output: OutputStream) {
        val record = buildJsonObject {
            put("version", FORMAT_VERSION)
            put("seen", JsonObject(t.mapValues { JsonPrimitive(it.value) }))
        }
        output.write(record.toString().encodeToByteArray())
    }

    private fun revisionOf(value: JsonPrimitive?): Int? = value?.takeIf { !it.isString }?.intOrNull?.takeIf { it > 0 }
}
