package com.myfamilypal.app.di

import com.myfamilypal.core.navigation.SessionObserver
import dagger.Module
import dagger.hilt.InstallIn
import dagger.hilt.components.SingletonComponent
import dagger.multibindings.Multibinds

/** The set of [SessionObserver] may be empty in a variant without the modules that contribute one. */
@Module
@InstallIn(SingletonComponent::class)
abstract class SessionObserversModule {
    @Multibinds
    abstract fun sessionObservers(): Set<SessionObserver>
}
