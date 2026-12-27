package com.myfamilypal.core.networking

import com.myfamilypal.core.common.MfpError
import com.myfamilypal.core.common.MfpResult
import kotlinx.coroutines.test.runTest
import kotlinx.serialization.json.JsonObject
import kotlinx.serialization.json.JsonPrimitive
import kotlin.test.Test
import kotlin.test.assertEquals

class CreationKeysTest {
    private var n = 0
    private val keys = CreationKeys { "key-${++n}" }
    private val sent = mutableListOf<String>()
    private fun body(name: String) = JsonObject(mapOf("name" to JsonPrimitive(name)))

    private suspend fun create(name: String, answered: Boolean, command: String = "CreateWorkout") =
        keys.creating<Unit>(command, body(name)) { key ->
            sent += key
            if (answered) MfpResult.Success(Unit) else MfpResult.Failure(MfpError.Network())
        }

    @Test
    fun `DIV-2099 a creation sent again after a lost answer keeps its key`() = runTest {
        create("A", answered = false)
        create("A", answered = false)
        create("A", answered = true)
        assertEquals(1, sent.toSet().size)
    }

    @Test
    fun `DIV-2099 another body or another command gets its own key`() = runTest {
        create("A", answered = false)
        create("B", answered = false)
        create("A", answered = false, command = "CreateGoal")
        assertEquals(3, sent.toSet().size)
    }

    @Test
    fun `DIV-2099 after an answer the same body is a new creation`() = runTest {
        create("A", answered = false)
        create("A", answered = true)
        create("A", answered = true)
        assertEquals(sent[0], sent[1])
        assertEquals(2, sent.toSet().size)
    }

    @Test
    fun `DIV-2099 only a command that may undo the creation makes the same body a new one`() = runTest {
        create("A", answered = false)
        create("B", answered = true)
        keys.answered("UpdateHealthProfile")
        create("A", answered = false)
        assertEquals(sent[0], sent[2])
        keys.answered("DeleteWorkout")
        create("A", answered = false)
        assertEquals(3, sent.toSet().size)
    }

    @Test
    fun `DIV-2099 what was made and then edited does not come back in place of a new one`() = runTest {
        for (edit in listOf("UpdateProgressEntry", "UpdateGoal", "UpdateWorkout", "UpdateCustomExercise")) {
            sent.clear()
            create("A", answered = false)
            keys.answered(edit)
            create("A", answered = true)
            assertEquals(2, sent.toSet().size, edit)
        }
    }
}
