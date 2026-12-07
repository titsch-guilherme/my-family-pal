package com.myfamilypal.core.telemetry

import dagger.Module
import dagger.Provides
import dagger.hilt.InstallIn
import dagger.hilt.components.SingletonComponent

@Module
@InstallIn(SingletonComponent::class)
object TelemetryModule {
    @Provides
    fun provideTelemetry(): Telemetry = NoOpTelemetry
}
