package com.myfamilypal.feature.menu

import com.myfamilypal.core.common.MfpError
import com.myfamilypal.core.common.MfpResult
import com.myfamilypal.core.common.map
import com.myfamilypal.core.navigation.MfpRoute
import com.myfamilypal.core.storage.LocalCache
import com.myfamilypal.feature.menu.adapters.outbound.MenuPlanStore
import com.myfamilypal.feature.menu.domain.CopySource
import com.myfamilypal.feature.menu.domain.Coverage
import com.myfamilypal.feature.menu.domain.DayPreview
import com.myfamilypal.feature.menu.domain.Dish
import com.myfamilypal.feature.menu.domain.Macros
import com.myfamilypal.feature.menu.domain.Meal
import com.myfamilypal.feature.menu.domain.MenuChoice
import com.myfamilypal.feature.menu.domain.MenuContext
import com.myfamilypal.feature.menu.domain.MenuGateway
import com.myfamilypal.feature.menu.domain.MenuPlan
import com.myfamilypal.feature.menu.domain.MenuStatus
import com.myfamilypal.feature.menu.domain.PreviewDay
import com.myfamilypal.feature.menu.fake.FAKE_MENU_TODAY
import com.myfamilypal.feature.menu.fake.FakeMenuPersona
import java.time.LocalDate
import kotlinx.coroutines.CompletableDeferred
import kotlinx.coroutines.runBlocking
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertFalse
import kotlin.test.assertNull
import kotlin.test.assertTrue

/** RF-ALI-CARDAPIO-016: the menu made step by step (prototype Cardapio, states `montarInicio` to `montarContinuar`). */
class RfAliCardapio016Test : MenuScreenTest() {
    private val generated = mutableListOf<Pair<Boolean, List<MenuChoice>?>>()
    private val asked = mutableListOf<PreviewDay>()
    private var offline = false

    /** While it is there, the service only answers once it completes. */
    private var answer: CompletableDeferred<Unit>? = null

    /** The member whose calories and macros the service puts in the range of the day; everyone else gets too much fat. */
    private var inRange: String? = null

    private fun world(plan: MenuPlan? = null, persona: FakeMenuPersona = FakeMenuPersona.Planning) =
        MenuWorld(persona, service = { Watched(it) }).also { w -> plan?.let(w::withPlan) }

    private fun MenuScreens.dishAt(date: LocalDate, meal: Meal) = world.kept()?.dishOf(date, meal)

    /** Opens the kept plan at the first day still to choose, or at [day]. */
    private fun open(plan: MenuPlan, day: Int? = null, world: MenuWorld = world(plan)): MenuScreens {
        val s = screens(world)
        val vm = s.plan(resume = true)
        if (day != null) vm.goTo(day)
        s.idle()
        return s
    }

    @Test
    fun `(RF-ALI-CARDAPIO-016) C01 Começar pelo passo a passo - é oferecido na semana vazia e abre com as quatro refeições marcadas`() {
        val s = screens(world())
        s.week(NEXT_WEEK)
        s.exists("Gerar cardápio")
        s.click("Montar passo a passo")
        assertEquals(MfpRoute.MenuPlan(NEXT_WEEK.toString()), s.world.navigator.routes.last())
        s.plan()
        s.exists("Metas de Guilherme e Marina. Sem leite e amendoim para Guilherme", substring = true)
        s.click("Começar")
        s.exists("Dia 1 de 7")
        assertEquals(MenuPlan.FIRST_MEALS, s.world.kept()?.meals)
    }

    @Test
    fun `(RF-ALI-CARDAPIO-016) C02 Gerar direto, sem o passo a passo`() {
        val s = screens(world())
        s.week(NEXT_WEEK)
        s.click("Gerar cardápio")
        s.generate()
        assertEquals(listOf<Pair<Boolean, List<MenuChoice>?>>(false to null), generated)
        assertEquals(MenuStatus.Draft, s.world.menu(NEXT_WEEK)?.status)
    }

    @Test
    fun `(RF-ALI-CARDAPIO-016) C03 Escolher as refeições de um dia - a próxima refeição abre e Próximo dia leva à terça`() {
        val s = open(planOf())
        assertEquals(1, s.count("Melhor para o dia"))
        s.click("Pão com ovos mexidos")
        assertTrue(s.hasLabel("Trocar café da manhã"))
        assertEquals(BREAD, s.dishAt(NEXT_WEEK, Meal.Breakfast))
        assertEquals(1, s.count("Melhor para o dia"))
        s.exists("As quantidades se ajustam conforme você escolhe o resto do dia.")
        repeat(3) { s.click(" kcal", substring = true) }
        assertEquals(emptyList(), s.world.kept()?.openMeals(NEXT_WEEK))
        s.absent("As quantidades se ajustam conforme você escolhe o resto do dia.")
        s.click("Próximo dia")
        s.exists("Dia 2 de 7")
        s.exists("Terça, 15")
    }

    @Test
    fun `(RF-ALI-CARDAPIO-016) C04 Proporções calculadas a cada escolha - a cobertura e as quantidades vêm do serviço`() {
        val s = open(planOf(dayOf(NEXT_WEEK)), day = 0)
        assertTrue(s.hasLabel("Cobertura do dia"))
        assertEquals(3, s.count("g de arroz branco cru", substring = true))
        assertEquals(PreviewDay(NEXT_WEEK, dayOf(NEXT_WEEK), includeLateSnack = false), asked.last())
    }

    @Test
    fun `(RF-ALI-CARDAPIO-016) C04 Meta atendida só com o dia inteiro escolhido (RN-ALI-CARDAPIO-005)`() {
        inRange = "marina"
        val s = open(planOf(dayOf(NEXT_WEEK).take(3)), day = 0)
        s.absent("Meta atendida")
        s.absent("Prot.", substring = true)
        s.click("Omelete de legumes", substring = true)
        assertEquals(1, s.count("Meta atendida"))
        s.exists("Prot. 96%", substring = true)
    }

    @Test
    fun `(RF-ALI-CARDAPIO-016) C04 a cada escolha, a cobertura de antes fica na tela até o serviço responder, sem o selo do dia inteiro`() {
        inRange = "marina"
        val s = open(planOf(dayOf(NEXT_WEEK).take(3)), day = 0)
        answer = CompletableDeferred()
        s.click("Omelete de legumes", substring = true)
        assertEquals(2, s.count("96% da meta"))
        s.absent("Meta atendida")
        answer?.complete(Unit)
        s.idle()
        assertEquals(1, s.count("Meta atendida"))
    }

    @Test
    fun `(RF-ALI-CARDAPIO-016) C05 Sugestões respeitam as restrições - Ver todas traz o que não combina com o aviso, e deixa escolher`() {
        val s = open(planOf(dayOf(NEXT_WEEK).take(1)))
        s.absent("Frango ao curry com arroz")
        s.click("Ver todas")
        s.exists("Almoço: todas as receitas")
        s.exists("Não combina com a dieta de Marina. Contém leite: Guilherme.")
        s.click("Frango ao curry com arroz", substring = true)
        assertTrue(s.hasLabel("Trocar almoço"))
        assertEquals(setOf("receita-frango-ao-curry-com-arroz"), s.world.kept()?.accepted)
    }

    @Test
    fun `(RF-ALI-CARDAPIO-016) C05 Ver todas avisa da restrição cadastrada depois de a montagem abrir`() {
        var set = false
        val world = MenuWorld(FakeMenuPersona.Planning) { real ->
            object : MenuGateway by real {
                override suspend fun listDishes(familyId: String, date: LocalDate) =
                    real.listDishes(familyId, date).map { all -> if (set) all else all.map { it.copy(warnings = emptyList()) } }
                override suspend fun getRestrictions(familyId: String, memberId: String) =
                    if (set) real.getRestrictions(familyId, memberId) else MfpResult.Success(null)
            }
        }
        val plan = planOf(dayOf(NEXT_WEEK).take(1))
        val s = open(plan, world = world.also { it.withPlan(plan) })
        s.click("Ver todas")
        s.absent("Não combina com a dieta de Marina", substring = true)
        s.tap("Fechar")
        set = true
        s.click("Ver todas")
        s.exists("Não combina com a dieta de Marina. Contém leite: Guilherme.")
    }

    @Test
    fun `(RF-ALI-CARDAPIO-016) C05 sem a lista de agora, Ver todas e Copiar não oferecem pratos sem o aviso (DIV-2470)`() {
        var failing = false
        val world = MenuWorld(FakeMenuPersona.Planning) { real ->
            object : MenuGateway by real {
                override suspend fun listDishes(familyId: String, date: LocalDate) =
                    if (failing) MfpResult.Failure(MfpError.Network()) else real.listDishes(familyId, date)
            }
        }
        val plan = planOf(dayOf(NEXT_WEEK) + MenuChoice(TUE, Meal.Breakfast, PORRIDGE))
        val s = open(plan, world = world.also { it.withPlan(plan) })
        failing = true
        s.click("Ver todas")
        s.exists("Não foi possível carregar", substring = true)
        s.absent("Frango ao curry com arroz")
        s.tap("Fechar")
        s.click("Copiar de segunda")
        s.exists("Não foi possível carregar", substring = true)
        s.absent("Copiar o dia inteiro")
        s.tap("Fechar")
        failing = false
        s.click("Copiar de segunda")
        s.exists("Copiar o dia inteiro")
    }

    @Test
    fun `(RF-ALI-CARDAPIO-016) C06 Repetir em outros dias - pergunta antes de trocar o que já foi escolhido`() {
        val s = open(planOf(dayOf(NEXT_WEEK) + MenuChoice(WED, Meal.Breakfast, PORRIDGE)), day = 0)
        fun repeat() {
            s.tap("Repetir café da manhã em outros dias")
            listOf("Terça, 15", "Quarta, 16", "Quinta, 17").forEach { s.clickLast(it) }
            s.click("Repetir em 3 dias")
            s.exists("Trocar o que já foi escolhido?")
            s.exists("Já há outra escolha para café da manhã em quarta.", substring = true)
        }
        fun breakfasts() = listOf(TUE, WED, THU).map { s.dishAt(it, Meal.Breakfast) }
        repeat()
        s.click("Manter")
        assertEquals(listOf<String?>(BREAD, PORRIDGE, BREAD), breakfasts())
        repeat()
        s.clickLast("Trocar")
        assertEquals(listOf<String?>(BREAD, BREAD, BREAD), breakfasts())
        assertEquals(emptyList(), planOf(dayOf(NEXT_WEEK)).repeatConflicts(Meal.Breakfast, BREAD, listOf(NEXT_WEEK, TUE)))
    }

    @Test
    fun `(RF-ALI-CARDAPIO-016) C07 Completar com o app - mantém o que foi escolhido e abre o resumo`() {
        val s = open(planOf(dayOf(NEXT_WEEK) + MenuChoice(TUE, Meal.Dinner, null)))
        s.click("Completar com o app")
        s.click("Ver agora")
        s.exists("Sua semana")
        val done = s.world.kept()!!
        assertEquals(0, done.missingCount(MenuPlan.days(NEXT_WEEK, FAKE_MENU_TODAY)))
        assertEquals(dayOf(NEXT_WEEK), done.choices.filter { it.date == NEXT_WEEK })
        assertEquals(MenuChoice(TUE, Meal.Dinner, null), done.choiceOf(TUE, Meal.Dinner))
        assertEquals(1, s.count("Sem planejar"))
        s.absent("sem escolha.", substring = true)
    }

    @Test
    fun `(RF-ALI-CARDAPIO-016) C08 Criar o rascunho - envia as escolhas, esquece a montagem e abre a semana em Rascunho`() {
        val s = open(planOf(dayOf(NEXT_WEEK)), day = 7)
        s.exists("24 refeições sem escolha.")
        s.click("Criar cardápio")
        assertEquals(listOf<Pair<Boolean, List<MenuChoice>?>>(false to dayOf(NEXT_WEEK)), generated)
        assertEquals(1, s.world.navigator.backs)
        assertNull(s.world.kept())
        s.week()
        s.exists("14 a 20 de dezembro · rascunho")
        s.exists("Cardápio de 14 a 20 dez criado em rascunho.")
        s.exists("Refeições vazias")
    }

    @Test
    fun `(RF-ALI-CARDAPIO-016) C08 só com pratos de refeições que saíram do plano, não cria a semana vazia`() {
        val s = open(planOf(dayOf(NEXT_WEEK).take(1)).copy(meals = listOf(Meal.Lunch)), day = 7)
        assertTrue(s.isTextDisabled("Criar cardápio"))
    }

    @Test
    fun `(RF-ALI-CARDAPIO-016) C09 Semana que já tem cardápio - confirma antes, e cancelar não muda nada`() {
        val world = world(planOf(dayOf(NEXT_WEEK))).withDraft()
        val before = world.menu(NEXT_WEEK)
        val s = open(planOf(), day = 7, world = world)
        s.click("Criar cardápio")
        s.exists("Substituir o cardápio desta semana?")
        s.click("Cancelar")
        assertEquals(before, world.menu(NEXT_WEEK))
        assertEquals(emptyList(), generated)
        s.click("Criar cardápio")
        s.click("Substituir")
        assertEquals(listOf(true), generated.map { it.first })
    }

    @Test
    fun `(RF-ALI-CARDAPIO-016) C10 Deixar uma refeição sem planejar - não conta como falta`() {
        val s = open(planOf(dayOf(NEXT_WEEK).take(3)))
        s.click("Não planejar")
        s.exists("Sem planejar")
        assertEquals(emptyList(), s.world.kept()?.openMeals(NEXT_WEEK))
        // Changing one's mind opens it again.
        s.click("Jantar", substring = true)
        s.exists("Não planejar")
        assertEquals(listOf(Meal.Dinner), s.world.kept()?.openMeals(NEXT_WEEK))
    }

    @Test
    fun `(RF-ALI-CARDAPIO-016) C11 Parar e continuar depois - Continuar abre a quarta, e Voltar vai ao dia anterior`() {
        val s = screens(world(planOf(dayOf(NEXT_WEEK) + dayOf(TUE))))
        s.week(NEXT_WEEK)
        s.exists("Você começou a montar esta semana. 2 de 7 dias prontos.")
        s.click("Continuar")
        assertEquals(MfpRoute.MenuPlan(NEXT_WEEK.toString(), resume = true), s.world.navigator.routes.last())
        s.plan(resume = true)
        s.exists("Quarta, 16")
        assertTrue(s.hasLabel("Segunda, 14, pronto"))
        s.tap("Voltar")
        s.exists("Dia 2 de 7")
    }

    @Test
    fun `(RF-ALI-CARDAPIO-016) C11 Continuar aparece ao voltar da montagem mesmo sem conexão`() {
        var down = false
        val world = MenuWorld(FakeMenuPersona.Planning) { real ->
            object : MenuGateway by real {
                override suspend fun getWeeklyMenu(familyId: String, weekStart: LocalDate) =
                    if (down) MfpResult.Failure(MfpError.Network()) else real.getWeeklyMenu(familyId, weekStart)
            }
        }
        val s = screens(world)
        val vm = s.week(NEXT_WEEK)
        s.absent("Continuar")
        world.withPlan(planOf(dayOf(NEXT_WEEK)))
        down = true
        vm.shown()
        s.idle()
        s.exists("Você começou a montar esta semana. 1 de 7 dias prontos.")
        s.exists("Continuar")
    }

    @Test
    fun `(RF-ALI-CARDAPIO-016) C11 Descartar esquece a montagem`() {
        val s = screens(world(planOf(dayOf(NEXT_WEEK))))
        s.week(NEXT_WEEK)
        s.click("Descartar")
        s.absent("Você começou a montar", substring = true)
        assertNull(s.world.kept())
    }

    @Test
    fun `(RF-ALI-CARDAPIO-016) C11 a montagem dura 7 dias ou até a semana passar (RN-ALI-CARDAPIO-022)`() {
        assertTrue(planOf().isAlive(LocalDate.of(2026, 12, 18)))
        assertFalse(planOf().isAlive(LocalDate.of(2026, 12, 19)))
        assertFalse(planOf().copy(weekStart = WEEK).isAlive(NEXT_WEEK))
        val s = screens(world(planOf().copy(savedOn = LocalDate.of(2026, 12, 1))))
        s.week(NEXT_WEEK)
        assertNull(s.world.kept())
    }

    @Test
    fun `(RF-ALI-CARDAPIO-016) C11 a montagem fica no aparelho, por família, membro e semana`() = runBlocking {
        val cache = MemoryCache()
        val store = MenuPlanStore(cache)
        val me = MenuContext("familia-exemplo", "guilherme", canEdit = true, members = emptyList())
        val plan = planOf(dayOf(NEXT_WEEK) + MenuChoice(TUE, Meal.Dinner, null)).copy(accepted = setOf(TOFU))
        store.write(me, plan)
        assertEquals(plan, store.read(me, NEXT_WEEK))
        assertNull(store.read(me.copy(memberId = "marina"), NEXT_WEEK))
        assertNull(store.read(me, WEEK))
        store.remove(me, NEXT_WEEK)
        assertNull(store.read(me, NEXT_WEEK))
        cache.values.keys.forEach { cache.values[it] = "{" }
        assertNull(store.read(me, NEXT_WEEK))
    }

    @Test
    fun `(RF-ALI-CARDAPIO-016) C12 Receita excluída enquanto a montagem estava parada - a refeição volta a ficar sem escolha`() {
        val s = open(planOf(dayOf(NEXT_WEEK) + dayOf(TUE, listOf(BREAD, TOFU, FRUIT, "receita-excluida"))))
        assertEquals(listOf(Meal.Dinner), s.world.kept()?.openMeals(TUE))
        assertEquals(emptyList(), s.world.kept()?.openMeals(NEXT_WEEK))
    }

    @Test
    fun `(RF-ALI-CARDAPIO-016) C12 Receita excluída com o resumo aberto - criar falha e a refeição volta a ficar sem escolha`() {
        var deleted = false
        val world = MenuWorld(FakeMenuPersona.Planning) { real ->
            object : MenuGateway by real {
                override suspend fun listDishes(familyId: String, date: LocalDate) =
                    real.listDishes(familyId, date).map { all -> if (deleted) all.filter { it.recipeId != OMELETTE } else all }
                override suspend fun generateMenu(familyId: String, weekStart: LocalDate, replaceExisting: Boolean, includeLateSnack: Boolean, choices: List<MenuChoice>?) =
                    if (choices.orEmpty().any { it.recipeId == OMELETTE }) MfpResult.Failure(MfpError.NotFound("recipe-not-found"))
                    else real.generateMenu(familyId, weekStart, replaceExisting, includeLateSnack, choices)
            }
        }
        val plan = planOf(dayOf(NEXT_WEEK))
        val s = open(plan, day = 7, world = world.also { it.withPlan(plan) })
        deleted = true
        s.click("Criar cardápio")
        s.exists("25 refeições sem escolha.")
        assertEquals(listOf(Meal.Dinner), s.world.kept()?.openMeals(NEXT_WEEK))
        s.click("Criar cardápio")
        assertEquals(1, s.world.navigator.backs)
    }

    @Test
    fun `(RF-ALI-CARDAPIO-016) C12 a refeição escolhida logo depois da falha de criar não se perde`() {
        var reading: CompletableDeferred<Unit>? = null
        val world = MenuWorld(FakeMenuPersona.Planning) { real ->
            object : MenuGateway by real {
                override suspend fun listDishes(familyId: String, date: LocalDate): MfpResult<List<Dish>> {
                    val wait = reading ?: return real.listDishes(familyId, date)
                    wait.await()
                    return real.listDishes(familyId, date).map { all -> all.filter { it.recipeId != OMELETTE } }
                }
                override suspend fun generateMenu(familyId: String, weekStart: LocalDate, replaceExisting: Boolean, includeLateSnack: Boolean, choices: List<MenuChoice>?) =
                    MfpResult.Failure(MfpError.NotFound("recipe-not-found"))
            }
        }
        val plan = planOf(dayOf(NEXT_WEEK))
        val s = screens(world.also { it.withPlan(plan) })
        val vm = s.plan(resume = true)
        vm.goTo(7)
        s.idle()
        val wait = CompletableDeferred<Unit>().also { reading = it }
        s.click("Criar cardápio")
        vm.goTo(1)
        vm.pick(Meal.Breakfast, PORRIDGE)
        s.idle()
        wait.complete(Unit)
        s.idle()
        assertEquals(PORRIDGE, s.dishAt(TUE, Meal.Breakfast))
        assertEquals(listOf(Meal.Dinner), s.world.kept()?.openMeals(NEXT_WEEK))
    }

    @Test
    fun `(RF-ALI-CARDAPIO-016) C12 o prato que passou a ter conflito volta a ficar sem escolha, menos o escolhido com o aviso`() {
        val dishes = listOf(BREAD, FRUIT, OMELETTE, TOFU).map { Dish(it, isFood = false, it, emptyList(), Macros(100.0, 0.0, 0.0, 0.0), if (it == TOFU) listOf("allergen:soy") else emptyList()) }
        val plan = planOf(dayOf(NEXT_WEEK))
        assertEquals(listOf(Meal.Lunch), plan.withCatalog(dishes).openMeals(NEXT_WEEK))
        assertEquals(4, plan.copy(accepted = setOf(TOFU)).withCatalog(dishes).choices.size)
    }

    @Test
    fun `(RF-ALI-CARDAPIO-016) C13 Sem permissão - o dependente não vê Montar passo a passo nem entra nele`() {
        val s = screens(world(persona = FakeMenuPersona.Dependent))
        s.week(NEXT_WEEK)
        s.exists("Ainda não há cardápio para esta semana")
        s.absent("Montar passo a passo")
        s.plan()
        assertEquals(1, s.world.navigator.backs)
    }

    @Test
    fun `(RF-ALI-CARDAPIO-016) C14 Copiar o jantar de ontem no almoço - o jantar vem primeiro e o de segunda não muda`() {
        val s = open(planOf(dayOf(NEXT_WEEK) + MenuChoice(TUE, Meal.Breakfast, PORRIDGE)))
        s.click("Copiar de segunda")
        s.absent("Do cardápio da semana anterior")
        s.clickLast("Omelete de legumes", substring = true)
        assertEquals(OMELETTE, s.dishAt(TUE, Meal.Lunch))
        assertEquals(dayOf(NEXT_WEEK), s.world.kept()?.choices?.filter { it.date == NEXT_WEEK })
        val source = planOf(dayOf(NEXT_WEEK)).copySource(TUE, listOf(NEXT_WEEK, TUE), emptyList()) { true }
        assertEquals(listOf(Meal.Dinner to OMELETTE, Meal.AfternoonSnack to FRUIT, Meal.Lunch to TOFU, Meal.Breakfast to BREAD), source?.meals)
    }

    @Test
    fun `(RF-ALI-CARDAPIO-016) C15 Copiar no primeiro dia - do domingo do cardápio da semana anterior`() {
        val s = open(planOf(dayOf(NEXT_WEEK).take(1)))
        s.click("Copiar de domingo, 13")
        s.exists("Do cardápio da semana anterior")
        s.clickLast("Sopa de lentilha", substring = true)
        assertEquals("receita-sopa-de-lentilha", s.dishAt(NEXT_WEEK, Meal.Lunch))
    }

    @Test
    fun `(RF-ALI-CARDAPIO-016) C16 Copiar o dia inteiro - só preenche o que estava sem escolha`() {
        val s = open(planOf(dayOf(NEXT_WEEK) + MenuChoice(TUE, Meal.Breakfast, PORRIDGE)))
        s.click("Copiar de segunda")
        s.click("Copiar o dia inteiro")
        assertEquals(listOf<String?>(PORRIDGE, TOFU, FRUIT, OMELETTE), MenuPlan.FIRST_MEALS.map { s.dishAt(TUE, it) })
    }

    @Test
    fun `(RF-ALI-CARDAPIO-016) C17 Sem dia anterior - Copiar de só aparece a partir da terça`() {
        val plan = planOf(dayOf(NEXT_WEEK).take(1))
        val s = open(plan, world = world(plan).apply { state.menus = emptyMap() })
        s.exists("Não planejar")
        s.absent("Copiar de", substring = true)
        s.tap("Terça, 15")
        s.exists("Copiar de segunda")
    }

    @Test
    fun `(RF-ALI-CARDAPIO-016) C04 sem conexão - as escolhas continuam na tela, e Tentar de novo calcula o dia (RN-ALI-CARDAPIO-021)`() {
        offline = true
        val s = open(planOf(dayOf(NEXT_WEEK)), day = 0)
        s.exists("Sem conexão para calcular o dia. Suas escolhas continuam guardadas neste aparelho.")
        s.exists("Omelete de legumes")
        assertTrue(s.isTextDisabled("Próximo dia"))
        offline = false
        s.click("Tentar de novo")
        assertTrue(s.hasLabel("Cobertura do dia"))
        assertFalse(s.isTextDisabled("Próximo dia"))
    }

    @Test
    fun `(RF-ALI-CARDAPIO-016) C15 na semana atual, os dias são de hoje em diante e o primeiro copia do dia anterior do cardápio (RN-ALI-CARDAPIO-021)`() {
        val today = FAKE_MENU_TODAY
        val days = MenuPlan.days(WEEK, today)
        assertEquals(listOf(today, today.plusDays(1)), days)
        val menu = MenuWorld().menu(WEEK)!!.meals.filter { it.date <= today }
        val yesterday = menu.filter { it.date == today.minusDays(1) }
        val kept = yesterday.first { it.meal == Meal.Dinner }
        val plan = planOf().copy(weekStart = WEEK)
        val source = plan.copySource(today, days, menu) { it == kept.recipeId }!!
        assertEquals(CopySource(today.minusDays(1), fromMenu = true, yesterday.filter { it.recipeId == kept.recipeId }.map { it.meal to it.recipeId }.sortedByDescending { it.first }), source)
        assertEquals(kept.recipeId, plan.copyWholeDay(today, source).dishOf(today, Meal.Dinner))
    }

    @Test
    fun `(RF-ALI-CARDAPIO-016) C10 a refeição que ninguém quer planejar vai como Não planejar (RN-ALI-CARDAPIO-021)`() {
        val plan = planOf(meals = listOf(Meal.Lunch, Meal.Dinner)).choose(NEXT_WEEK, Meal.Lunch, TOFU)
        val sent = listOf(MenuChoice(NEXT_WEEK, Meal.Lunch, TOFU), MenuChoice(NEXT_WEEK, Meal.Breakfast, null), MenuChoice(NEXT_WEEK, Meal.AfternoonSnack, null))
        assertEquals(sent, plan.choicesToSend(listOf(NEXT_WEEK)))
        assertEquals(TUE, planOf(dayOf(NEXT_WEEK)).nextDay(listOf(NEXT_WEEK, TUE)))
    }

    private companion object {
        val TUE: LocalDate = NEXT_WEEK.plusDays(1)
        val WED: LocalDate = NEXT_WEEK.plusDays(2)
        val THU: LocalDate = NEXT_WEEK.plusDays(3)
    }

    /** What the screens ask of the service, which can be out of reach. */
    private inner class Watched(private val real: MenuGateway) : MenuGateway by real {
        override suspend fun generateMenu(familyId: String, weekStart: LocalDate, replaceExisting: Boolean, includeLateSnack: Boolean, choices: List<MenuChoice>?) =
            real.generateMenu(familyId, weekStart, replaceExisting, includeLateSnack, choices).also { generated += replaceExisting to choices }

        override suspend fun previewDay(familyId: String, input: PreviewDay): MfpResult<DayPreview> {
            answer?.await()
            return if (offline) MfpResult.Failure(MfpError.Network()) else real.previewDay(familyId, input).map(::ranged).also { asked += input }
        }

        private fun ranged(day: DayPreview) =
            if (inRange == null) day else day.copy(coverage = day.coverage.map { Coverage(it.memberId, it.date, 96.0, 96.0, 93.0, if (it.memberId == inRange) 104.0 else 130.0) })
    }

    private class MemoryCache(val values: MutableMap<String, String> = mutableMapOf()) : LocalCache {
        override suspend fun get(key: String) = values[key]
        override suspend fun put(key: String, value: String) {
            values[key] = value
        }
        override suspend fun clear() = values.clear()
        override suspend fun clearExcept(keep: Set<String>) {
            values.keys.retainAll(keep)
        }
    }
}
