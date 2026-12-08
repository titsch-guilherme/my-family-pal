package com.myfamilypal.core.contracts

import kotlinx.serialization.Serializable

/**
 * `QRY-ListFamilyMembers` (`GET /api/family/v1/queries/ListFamilyMembers`).
 *
 * PROVISÓRIO: escrito à mão a partir de `03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-identidade-familia.md`
 * até a geração a partir de `codigo/contratos` (ADR-0018). `kind`/`role`/`status` são strings abertas
 * para tolerar valores novos do servidor.
 */
@Serializable
data class ListFamilyMembersResponse(val members: List<FamilyMemberDto> = emptyList())

@Serializable
data class FamilyMemberDto(
    val id: String,
    val displayName: String,
    /** `adult` | `dependent` */
    val kind: String,
    /** `admin` | `member` */
    val role: String,
    /** `active` | `pending` */
    val status: String,
)

object FamilyContracts {
    const val LIST_FAMILY_MEMBERS = "ListFamilyMembers"
    val listFamilyMembersPath: String = ApiPaths.query(ServiceSlug.Family, 1, LIST_FAMILY_MEMBERS)
}
