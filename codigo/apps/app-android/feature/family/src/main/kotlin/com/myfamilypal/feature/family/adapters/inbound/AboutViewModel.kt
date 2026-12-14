package com.myfamilypal.feature.family.adapters.inbound

import androidx.lifecycle.viewModelScope
import com.myfamilypal.core.common.MfpError
import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.core.config.AppConfig
import com.myfamilypal.core.config.LegalPage
import com.myfamilypal.feature.family.application.FamilyUseCases
import com.myfamilypal.feature.family.domain.AboutRules
import com.myfamilypal.feature.family.domain.LegalVersions
import com.myfamilypal.feature.family.domain.LicenseEntry
import com.myfamilypal.feature.family.domain.LicenseSource
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch
import java.util.Locale
import javax.inject.Inject

/** What the person accepted (RN-IDF-SOBRE-004): the version of each text and when, not the version in force. */
data class AcceptedLegal(val versions: LegalVersions, val acceptedAt: String)

/**
 * About the app (RF-IDF-SOBRE-001 to -006). Everything but the accepted terms is in the APK (version, FAQ, licenses), so
 * the screens open offline; the accepted terms come from the stored family state first and then from the service. The
 * family list is loaded too, for the list-detail from 840 dp (RF-IDF-SOBRE-001 C03).
 */
@HiltViewModel
class AboutViewModel @Inject constructor(
    useCases: FamilyUseCases,
    env: FamilyDataEnvironment,
    private val licenseSource: LicenseSource,
    private val config: AppConfig,
) : FamilyBaseViewModel(useCases, env) {
    val version: String = config.versionName
    val buildNumber: String = config.buildNumber

    private val _family = MutableStateFlow<FamilyData?>(null)
    val family: StateFlow<FamilyData?> = _family.asStateFlow()

    private val _accepted = MutableStateFlow<AcceptedLegal?>(null)
    val accepted: StateFlow<AcceptedLegal?> = _accepted.asStateFlow()

    private val _licenses = MutableStateFlow<Load<List<LicenseEntry>>>(Load.Loading)
    val licenses: StateFlow<Load<List<LicenseEntry>>> = _licenses.asStateFlow()

    init {
        viewModelScope.launch {
            env.snapshots.read()?.toData()?.let(::show)
            reload()
        }
        loadLicenses()
    }

    private fun show(data: FamilyData) {
        _family.value = data
        val versions = AboutRules.legalVersions(data.context.termsAcceptedVersion)
        val at = data.context.termsAcceptedAt
        if (versions != null && at != null) _accepted.value = AcceptedLegal(versions, at)
    }

    override suspend fun reload(): Boolean {
        val r = useCases.loadFamily()
        if (r is MfpResult.Success) show(r.value)
        return r is MfpResult.Success
    }

    fun loadLicenses() {
        _licenses.value = Load.Loading
        viewModelScope.launch {
            _licenses.value = runCatching { licenseSource.list() }.fold({ Load.Ready(it) }, { Load.Failed(MfpError.Unknown(it)) })
        }
    }

    /** Landing of the same environment in the app language (RF-IDF-SOBRE-003, RN-LND-LEGAL-006). */
    fun legalUrl(page: LegalPage, locale: Locale = Locale.getDefault()): String = config.legalUrl(page, locale = locale)

    /**
     * Links that leave the app need the connection (RF-APP-DADOS-004): offline, the notice and nothing opens. Returns
     * whether the link may open.
     */
    fun canOpenExternal(): Boolean = online.value.also { if (!it) emit(FamilyEffect.Snackbar(Message.AboutOffline)) }
}
