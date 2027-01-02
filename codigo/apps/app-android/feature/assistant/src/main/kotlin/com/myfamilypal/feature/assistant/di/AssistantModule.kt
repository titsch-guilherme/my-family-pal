package com.myfamilypal.feature.assistant.di

import com.myfamilypal.core.navigation.AssistantField
import com.myfamilypal.core.navigation.MfpRoute
import com.myfamilypal.core.navigation.NavEntryInstaller
import com.myfamilypal.feature.assistant.adapters.inbound.ActionsRoute
import com.myfamilypal.feature.assistant.adapters.inbound.AssistantRoute
import com.myfamilypal.feature.assistant.adapters.inbound.ConversationsRoute
import com.myfamilypal.feature.assistant.adapters.inbound.McpRoute
import com.myfamilypal.feature.assistant.adapters.outbound.DeviceDictation
import com.myfamilypal.feature.assistant.adapters.outbound.DevicePhotoReducer
import com.myfamilypal.feature.assistant.application.OpenTalk
import com.myfamilypal.feature.assistant.domain.Dictation
import com.myfamilypal.feature.assistant.domain.ReducePhoto
import dagger.Module
import dagger.Provides
import dagger.hilt.InstallIn
import dagger.hilt.components.SingletonComponent
import dagger.multibindings.IntoSet
import javax.inject.Singleton

@Module
@InstallIn(SingletonComponent::class)
object AssistantModule {
    // The outbound ports are bound by :app (ADR-0051): simulated only in the mock variant, HTTP in dev and prod.

    @Provides
    fun provideReducePhoto(reducer: DevicePhotoReducer): ReducePhoto = reducer

    @Provides
    fun provideDictation(device: DeviceDictation): Dictation = device

    @Provides
    @IntoSet
    fun provideNavEntries(): NavEntryInstaller = NavEntryInstaller { scope ->
        scope.entry<MfpRoute.Assistant> { AssistantRoute() }
        scope.entry<MfpRoute.AssistantConversations> { ConversationsRoute() }
        scope.entry<MfpRoute.AssistantActions> { ActionsRoute() }
        scope.entry<MfpRoute.AssistantMcp> { McpRoute() }
    }

    /** Shared by the conversation and the list of conversations. */
    @Provides
    @Singleton
    fun provideOpenTalk() = OpenTalk()

    /** The Home asks here for the focus on the field, without knowing the assistant (RF-INI-RESUMO-005). */
    @Provides
    @Singleton
    fun provideAssistantField() = AssistantField()
}
