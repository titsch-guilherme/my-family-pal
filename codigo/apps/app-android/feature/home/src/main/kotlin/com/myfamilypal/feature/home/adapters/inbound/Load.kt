package com.myfamilypal.feature.home.adapters.inbound

/** One card's data: loading for the first time, failed (with "Tentar de novo" in its place) or loaded. */
sealed interface Load<out T> {
    data object Loading : Load<Nothing>
    data object Failed : Load<Nothing>
    data class Ready<T>(val value: T) : Load<T>
}

internal fun <T> Load<T>.value(): T? = (this as? Load.Ready)?.value
