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

    /** The HTTP client reports every `trace-id` it sends; telemetry keeps the last one (`last_trace_id`). */
    @Provides
    @Singleton
    fun provideTraceObserver(telemetry: Telemetry): TraceObserver = TraceObserver { telemetry.setLastTraceId(it) }
}
