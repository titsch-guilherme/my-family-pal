package com.myfamilypal.feature.home.fake

import com.myfamilypal.feature.home.domain.HomeSnapshot
import com.myfamilypal.feature.home.domain.HomeStore
import java.time.LocalDate

/** What the Home keeps, only while the app runs (mock variant and tests, ADR-0051). */
class InMemoryHomeStore : HomeStore {
    private var kept: HomeSnapshot? = null
    private val days = mutableMapOf<String, LocalDate>()

    override suspend fun snapshot(): HomeSnapshot? = kept
    override suspend fun keep(snapshot: HomeSnapshot) {
        kept = snapshot
    }
    override suspend fun lastCelebrated(memberId: String): LocalDate? = days[memberId]
    override suspend fun celebrated(memberId: String, date: LocalDate) {
        days[memberId] = date
    }
}
