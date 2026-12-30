package com.myfamilypal.core.designsystem.components

// GENERATED from 05-design/design-system/componentes/3-aprovado/ModuleScene/scenes.json: do not edit by hand,
// run `python3 -I 05-design/_ferramentas/gerar_cenas.py gerar`.

internal const val SCENE_WIDTH = 320f
internal const val SCENE_HEIGHT = 280f
internal const val SCENE_MOVE_MS = 700
internal val SCENE_EASING = floatArrayOf(0.3f, 1.25f, 0.4f, 1f)

/** When each shape starts to move, in paint order. */
internal val SCENE_DELAYS_MS = intArrayOf(0, 80, 120, 200, 280, 360, 420, 480)

/** The drawings the eight shapes make, each with its shapes in paint order; null is a shape the drawing does not use. */
enum class MfpScene(internal val shapes: List<SceneShape?>) {
    Welcome(
        listOf(
            SceneShape(52f, 170f, 102f, 78f, 27f, SceneFill.Nogueira),
            null,
            SceneShape(52f, 32f, 102f, 126f, 27f, SceneFill.Salvia),
            SceneShape(166f, 146f, 102f, 102f, 27f, SceneFill.Abeto),
            SceneShape(166f, 32f, 102f, 102f, 51f, SceneFill.Rose),
            null,
            null,
            null,
        ),
    ),
    Family(
        listOf(
            SceneShape(192f, 168f, 54f, 80f, 24f, SceneFill.Nogueira),
            SceneShape(47f, 50f, 50f, 50f, 25f, SceneFill.SalviaSoft),
            SceneShape(36f, 112f, 72f, 136f, 32f, SceneFill.Salvia),
            SceneShape(116f, 130f, 68f, 118f, 30f, SceneFill.Abeto),
            SceneShape(254f, 192f, 42f, 56f, 20f, SceneFill.Rose),
            SceneShape(127f, 72f, 46f, 46f, 23f, SceneFill.AbetoSoft),
            SceneShape(199f, 118f, 40f, 40f, 20f, SceneFill.NogueiraSoft),
            SceneShape(258f, 148f, 34f, 34f, 17f, SceneFill.RoseSoft),
        ),
    ),
    Nutrition(
        listOf(
            SceneShape(20f, 44f, 280f, 192f, 36f, SceneFill.Nogueira),
            SceneShape(84f, 64f, 152f, 152f, 76f, SceneFill.Paper),
            SceneShape(108f, 92f, 54f, 88f, 27f, SceneFill.Salvia),
            SceneShape(170f, 142f, 40f, 40f, 16f, SceneFill.Abeto),
            SceneShape(170f, 90f, 44f, 44f, 22f, SceneFill.Rose),
            SceneShape(254f, 80f, 14f, 120f, 7f, SceneFill.Paper),
            SceneShape(54f, 80f, 12f, 120f, 6f, SceneFill.Paper),
            SceneShape(46f, 80f, 28f, 44f, 12f, SceneFill.Paper),
        ),
    ),
    Health(
        listOf(
            SceneShape(28f, 68f, 264f, 14f, 7f, SceneFill.Nogueira),
            SceneShape(260f, 26f, 28f, 98f, 14f, SceneFill.Abeto),
            SceneShape(114f, 168f, 92f, 88f, 38f, SceneFill.Salvia),
            SceneShape(32f, 26f, 28f, 98f, 14f, SceneFill.Abeto),
            SceneShape(134f, 104f, 52f, 52f, 26f, SceneFill.Rose),
            SceneShape(68f, 256f, 184f, 12f, 6f, SceneFill.Line),
            SceneShape(104f, 66f, 22f, 142f, 11f, SceneFill.Salvia),
            SceneShape(194f, 66f, 22f, 142f, 11f, SceneFill.Salvia),
        ),
    ),
    TasksCalendar(
        listOf(
            SceneShape(68f, 66f, 184f, 198f, 30f, SceneFill.Nogueira),
            SceneShape(52f, 44f, 216f, 204f, 30f, SceneFill.Paper),
            SceneShape(52f, 44f, 216f, 56f, 28f, SceneFill.Salvia),
            SceneShape(76f, 124f, 112f, 24f, 12f, SceneFill.Abeto),
            SceneShape(204f, 116f, 40f, 40f, 20f, SceneFill.Rose),
            SceneShape(76f, 204f, 132f, 24f, 12f, SceneFill.Line),
            SceneShape(142f, 26f, 36f, 34f, 17f, SceneFill.Nogueira),
            SceneShape(76f, 164f, 76f, 24f, 12f, SceneFill.NogueiraSoft),
        ),
    ),
    Assistant(
        listOf(
            SceneShape(80f, 216f, 116f, 36f, 18f, SceneFill.Nogueira),
            null,
            SceneShape(128f, 32f, 160f, 72f, 32f, SceneFill.Salvia),
            SceneShape(32f, 116f, 196f, 88f, 34f, SceneFill.Abeto),
            SceneShape(32f, 214f, 40f, 40f, 20f, SceneFill.Rose),
            SceneShape(92f, 151f, 18f, 18f, 9f, SceneFill.Paper),
            SceneShape(121f, 151f, 18f, 18f, 9f, SceneFill.Paper),
            SceneShape(150f, 151f, 18f, 18f, 9f, SceneFill.Paper),
        ),
    ),
    MenuRecipes(
        listOf(
            SceneShape(34f, 48f, 252f, 184f, 24f, SceneFill.Nogueira),
            SceneShape(48f, 62f, 108f, 156f, 14f, SceneFill.Paper),
            SceneShape(62f, 78f, 80f, 58f, 16f, SceneFill.Salvia),
            SceneShape(62f, 152f, 80f, 14f, 7f, SceneFill.Abeto),
            SceneShape(62f, 180f, 50f, 14f, 7f, SceneFill.Rose),
            SceneShape(164f, 62f, 108f, 156f, 14f, SceneFill.Paper),
            SceneShape(178f, 82f, 80f, 14f, 7f, SceneFill.SalviaSoft),
            SceneShape(178f, 110f, 54f, 14f, 7f, SceneFill.NogueiraSoft),
        ),
    ),
    MenuPot(
        listOf(
            SceneShape(52f, 152f, 216f, 20f, 10f, SceneFill.Nogueira),
            SceneShape(72f, 244f, 176f, 14f, 7f, SceneFill.Nogueira),
            SceneShape(72f, 106f, 176f, 24f, 12f, SceneFill.Salvia),
            SceneShape(84f, 132f, 152f, 102f, 30f, SceneFill.Abeto),
            SceneShape(145f, 80f, 30f, 30f, 15f, SceneFill.Rose),
            SceneShape(110f, 24f, 14f, 46f, 7f, SceneFill.SalviaSoft),
            SceneShape(153f, 12f, 14f, 52f, 7f, SceneFill.SalviaSoft),
            SceneShape(196f, 24f, 14f, 46f, 7f, SceneFill.SalviaSoft),
        ),
    ),
    MenuScale(
        listOf(
            SceneShape(92f, 136f, 136f, 112f, 32f, SceneFill.Nogueira),
            SceneShape(128f, 156f, 64f, 64f, 32f, SceneFill.Paper),
            SceneShape(48f, 108f, 224f, 22f, 11f, SceneFill.Salvia),
            SceneShape(172f, 62f, 48f, 44f, 14f, SceneFill.Abeto),
            SceneShape(108f, 54f, 54f, 54f, 27f, SceneFill.Rose),
            SceneShape(156f, 166f, 8f, 28f, 4f, SceneFill.Nogueira),
            SceneShape(128f, 42f, 16f, 18f, 8f, SceneFill.AbetoSoft),
            SceneShape(188f, 46f, 16f, 18f, 8f, SceneFill.AbetoSoft),
        ),
    ),
    MenuWeek(
        listOf(
            SceneShape(28f, 44f, 264f, 192f, 32f, SceneFill.Nogueira),
            SceneShape(48f, 146f, 66f, 70f, 18f, SceneFill.Paper),
            SceneShape(48f, 64f, 66f, 70f, 18f, SceneFill.Salvia),
            SceneShape(127f, 64f, 66f, 70f, 18f, SceneFill.Abeto),
            SceneShape(206f, 64f, 66f, 70f, 18f, SceneFill.Rose),
            SceneShape(127f, 146f, 66f, 70f, 18f, SceneFill.NogueiraSoft),
            SceneShape(206f, 146f, 66f, 70f, 18f, SceneFill.SalviaSoft),
            SceneShape(148f, 22f, 24f, 40f, 12f, SceneFill.Nogueira),
        ),
    ),
}
