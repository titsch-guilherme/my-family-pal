package com.myfamilypal.feature.assistant.di

import com.myfamilypal.core.navigation.MfpRoute
import com.myfamilypal.core.navigation.NavEntryInstaller
import com.myfamilypal.feature.assistant.adapters.inbound.AssistantRoute
import com.myfamilypal.feature.assistant.adapters.outbound.FakeAssistantGateway
import com.myfamilypal.feature.assistant.application.ListAssistantMessages
import com.myfamilypal.feature.assistant.domain.AssistantGateway
import dagger.Module
import dagger.Provides
import dagger.hilt.InstallIn
import dagger.hilt.components.SingletonComponent
import dagger.multibindings.IntoSet

@Module
@InstallIn(SingletonComponent::class)
object AssistantModule {
    // PLACEHOLDER: troque o Fake pelo adaptador HTTP quando o serviço existir.
    @Provides
    fun provideAssistantGateway(): AssistantGateway = FakeAssistantGateway()

    @Provides
    fun provideListAssistantMessages(repository: AssistantGateway) = ListAssistantMessages(repository)

    @Provides
    @IntoSet
    fun provideNavEntries(): NavEntryInstaller = NavEntryInstaller { scope ->
        scope.entry<MfpRoute.Assistant> { AssistantRoute() }
    }
}
