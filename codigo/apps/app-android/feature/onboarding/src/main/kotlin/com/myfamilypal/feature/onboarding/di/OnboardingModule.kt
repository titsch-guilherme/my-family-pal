package com.myfamilypal.feature.onboarding.di

import android.content.Context
import androidx.datastore.core.DataStoreFactory
import com.myfamilypal.feature.onboarding.adapters.outbound.DataStoreSeenStore
import com.myfamilypal.feature.onboarding.adapters.outbound.PACKAGED_TOUR
import com.myfamilypal.feature.onboarding.adapters.outbound.SeenSerializer
import com.myfamilypal.feature.onboarding.domain.SeenStore
import com.myfamilypal.feature.onboarding.domain.TourDefinition
import dagger.Module
import dagger.Provides
import dagger.hilt.InstallIn
import dagger.hilt.android.qualifiers.ApplicationContext
import dagger.hilt.components.SingletonComponent
import java.io.File
import javax.inject.Singleton

/** The same in every variant (ADR-0051): the pages and the record live in the app, so there is nothing to simulate. */
@Module
@InstallIn(SingletonComponent::class)
object OnboardingModule {
    @Provides
    fun provideTour(): TourDefinition = PACKAGED_TOUR

    @Provides
    @Singleton
    fun provideSeenStore(@ApplicationContext context: Context): SeenStore =
        DataStoreSeenStore(DataStoreFactory.create(SeenSerializer) { File(context.filesDir, "datastore/${DataStoreSeenStore.FILE_NAME}") })
}
