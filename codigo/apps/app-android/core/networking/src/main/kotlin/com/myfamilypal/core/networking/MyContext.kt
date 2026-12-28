package com.myfamilypal.core.networking

import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.core.contracts.FamilyContracts
import com.myfamilypal.core.contracts.MyContextDto
import com.myfamilypal.core.networking.ReadYourWrites.Companion.withMinVersion

/**
 * QRY-GetMyContext, who is using the app and their family, waiting for the version of the account this run wrote
 * (ADR-0078). Every module reads the account here: right after "Criar família" a plain read can still come without the
 * family, and the screen would show an error or an account without one (DIV-2346).
 */
suspend fun ApiClient.myContext(versions: ReadYourWrites): MfpResult<MyContextDto> =
    versions.readOwn(MyContextDto::userId) { minVersion -> query(FamilyContracts.getMyContextPath, emptyMap<String, String>().withMinVersion(minVersion)) }
