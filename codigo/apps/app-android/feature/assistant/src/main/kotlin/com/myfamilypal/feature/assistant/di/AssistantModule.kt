package com.myfamilypal.feature.assistant.di

import com.myfamilypal.core.navigation.MfpRoute
import com.myfamilypal.core.navigation.NavEntryInstaller
import com.myfamilypal.feature.assistant.adapters.inbound.AssistantRoute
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
    // A porta de saída é ligada pelo :app (ADR-0051): simulada só na variante mock; sem serviço ainda, vazia em dev e prod,
    // onde o destino fica escondido.

    @Provides
    fun provideListAssistantMessages(repository: AssistantGateway) = ListAssistantMessages(repository)

    @Provides
    @IntoSet
    fun provideNavEntries(): NavEntryInstaller = NavEntryInstaller { scope ->
        scope.entry<MfpRoute.Assistant> { AssistantRoute() }
    }
}
