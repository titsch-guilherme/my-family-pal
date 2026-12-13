package com.myfamilypal.core.telemetry

import com.myfamilypal.core.common.TraceObserver
import dagger.Module
import dagger.Provides
import dagger.hilt.InstallIn
import dagger.hilt.components.SingletonComponent
import javax.inject.Singleton

@Module
@InstallIn(SingletonComponent::class)
object TelemetryModule {
    @Provides
    @Singleton
    fun provideTelemetry(): Telemetry = SanitizingTelemetry(NoOpTelemetry)

    /** O cliente HTTP informa cada `trace-id` enviado; a telemetria guarda o último (`last_trace_id`). */
    @Provides
    @Singleton
    fun provideTraceObserver(telemetry: Telemetry): TraceObserver = TraceObserver { telemetry.setLastTraceId(it) }
}
