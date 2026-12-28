package com.myfamilypal.feature.foods

import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.core.common.map
import com.myfamilypal.feature.foods.adapters.inbound.DiaryFormat
import com.myfamilypal.feature.foods.domain.FoodsContext
import com.myfamilypal.feature.foods.domain.FoodsGateway
import com.myfamilypal.feature.foods.domain.Targets
import com.myfamilypal.feature.foods.domain.TargetsHistoryItem
import com.myfamilypal.feature.foods.domain.TargetsOrigin
import com.myfamilypal.feature.foods.fake.FakeTargets
import kotlin.test.Test

/** DIV-2121: the family no longer lists Marina, who registered and changed things; her id never takes the place of her name. */
class WhoLeftTheFamilyTest : FoodsScreenTest() {
    override fun world() = FoodsWorld { real ->
        object : FoodsGateway by real {
            override suspend fun getContext(): MfpResult<FoodsContext?> = real.getContext().map { c ->
                c?.copy(memberNames = c.memberNames - "marina", members = c.members.filter { it.memberId != "marina" })
            }
        }
    }

    @Test
    fun `(RF-ALI-ALIMENTO-003) C01 Detalhes - who registered the food left the family`() {
        s.detail("alimento-pao-de-queijo-da-vo")
        s.exists("Pães e panificados", substring = true)
        s.absent("cadastrado por", substring = true)
        s.absent("marina", substring = true)
    }

    @Test
    fun `(RF-ALI-DIARIO-011) C04 Outro adulto da família - who logged for the dependent left the family`() {
        s.diary()
        s.click("Lia")
        s.exists("Paçoca", substring = true)
        s.absent("registrou", substring = true)
        s.absent("marina", substring = true)
    }

    @Test
    fun `(RF-ALI-DIARIO-008) C01 - Alterar registro keeps the meal and the time when who logged left the family`() {
        val entry = s.world.state.diary.entries.first { it.memberId == "lia" && it.entry.recordedBy == "marina" }.entry
        s.editEntry(entry.entryId, member = "lia")
        s.exists("Lanche da tarde · ${DiaryFormat.timeOf(entry.recordedAt)}")
        s.absent("marina", substring = true)
    }

    @Test
    fun `(RF-ALI-MACRO-008) C01 Histórico - who changed the target left the family`() {
        val targets = Targets(1500.0, 70.0, 200.0, 45.0, percentMode = false, percent = null, origin = TargetsOrigin.Manual)
        s.world.state.diary.targets["lia"] = FakeTargets(targets, listOf(TargetsHistoryItem(targets, "marina", "2026-12-08T10:00:00-03:00")))
        s.targets(member = "lia")
        s.exists("Última alteração: 8 dez")
        s.targetsHistory(member = "lia")
        s.exists("8 dez")
        s.absent("marina", substring = true)
    }
}
