package com.myfamilypal.app

import com.myfamilypal.app.di.MockModule
import com.myfamilypal.feature.goals.fake.FakeHealthGateway
import com.myfamilypal.feature.workouts.fake.FakeSavedSessions
import com.myfamilypal.feature.workouts.fake.FakeSessionArchive
import org.junit.Assert.assertSame
import org.junit.Assert.assertTrue
import org.junit.Test

/** The mock variant (ADR-0051) keeps the in-memory health adapters seeded like the prototypes (Maestro, captures). */
class HealthAdaptersMockTest {
    @Test
    fun `mock resolves the in-memory health adapters`() {
        assertTrue(MockModule.provideHealthGateway() is FakeHealthGateway)
        val store = MockModule.provideHealthStore()
        assertSame(store.exercises, MockModule.provideExerciseRepository(store))
        assertSame(store.workoutRepository, MockModule.provideWorkoutRepository(store))
        assertSame(store.healthMembers, MockModule.provideHealthMembers(store))
        assertTrue(MockModule.provideSessionArchive(store) is FakeSessionArchive)
        assertTrue(MockModule.provideSavedSessions(store) is FakeSavedSessions)
    }
}
