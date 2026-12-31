package com.myfamilypal.feature.assistant.di

import com.myfamilypal.core.navigation.MfpRoute
import com.myfamilypal.core.navigation.NavEntryInstaller
import com.myfamilypal.feature.assistant.adapters.inbound.AssistantRoute
import com.myfamilypal.feature.assistant.adapters.outbound.DeviceDictation
import com.myfamilypal.feature.assistant.adapters.outbound.DevicePhotoReducer
import com.myfamilypal.feature.assistant.domain.Dictation
import com.myfamilypal.feature.assistant.domain.ReducePhoto
import dagger.Module
import dagger.Provides
import dagger.hilt.InstallIn
import dagger.hilt.components.SingletonComponent
import dagger.multibindings.IntoSet

@Module
@InstallIn(SingletonComponent::class)
object AssistantModule {
    // The outbound port is bound by :app (ADR-0051): simulated only in the mock variant, HTTP in dev and prod.

    @Provides
    fun provideReducePhoto(reducer: DevicePhotoReducer): ReducePhoto = reducer

    @Provides
    fun provideDictation(device: DeviceDictation): Dictation = device

    @Provides
    @IntoSet
    fun provideNavEntries(): NavEntryInstaller = NavEntryInstaller { scope ->
        scope.entry<MfpRoute.Assistant> { AssistantRoute() }
    }
}
