package com.myfamilypal.feature.family.domain

enum class MemberKind { Adult, Dependent }

enum class MemberRole { Admin, Member }

/** `Pending` = convite ainda não aceito (só o admin enxerga). */
enum class MemberStatus { Active, Pending }

data class FamilyMember(
    val id: String,
    val displayName: String,
    val kind: MemberKind,
    val role: MemberRole,
    val status: MemberStatus,
)
