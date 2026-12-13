package com.myfamilypal.feature.goals.domain

// Copy of the measures catalog ART-MEDIDAS (01-requisitos-funcionais/_artefatos/catalogo-de-medidas/catalogo-de-medidas.json,
// version 2026-12-10). MeasureCatalogTest checks it against the JSON, so a change there fails the tests until this is updated.

/** Measure groups of the catalog, with their names per locale. */
enum class MeasureGroup(val id: String, val names: Map<String, String>) {
    BodyWeight("body_weight", mapOf("pt-BR" to "Peso corporal", "en-US" to "Body weight")),
    BodyComposition("body_composition", mapOf("pt-BR" to "Composição corporal", "en-US" to "Body composition")),
    Circumference("circumference", mapOf("pt-BR" to "Circunferências", "en-US" to "Circumferences")),
    Skinfold("skinfold", mapOf("pt-BR" to "Dobras cutâneas", "en-US" to "Skinfolds"));
}

/** Units in SI (the catalog stores metric; imperial conversion is presentation only, PQ-147). */
enum class MeasureUnit(val id: String, val symbol: String) {
    Kg("kg", "kg"),
    Cm("cm", "cm"),
    Mm("mm", "mm"),
    Percent("percent", "%");
}

enum class Side { Right, Left }

enum class Sex { Male, Female }

/** A measure of the catalog: the id never changes (goals and entries point to it). */
data class Measure(val id: String, val group: MeasureGroup, val unit: MeasureUnit, val side: Side?, val names: Map<String, String>, val howTo: Map<String, String>, val active: Boolean = true)

/** An assessment protocol: measures recorded together on one date (RN-SAU-PROGRESSO-009). */
data class Protocol(val id: String, val sex: Sex?, val measureIds: List<String>, val names: Map<String, String>)

object MeasureCatalog {
    const val VERSION = "2026-12-10"

    val measures: List<Measure> = listOf(
        Measure(
            "body-weight", MeasureGroup.BodyWeight, MeasureUnit.Kg, null,
            mapOf("pt-BR" to "Peso", "en-US" to "Weight"),
            mapOf(
                "pt-BR" to "Pela manhã, em jejum, depois de ir ao banheiro, com pouca roupa, na mesma balança.",
                "en-US" to "In the morning, fasted, after using the bathroom, wearing light clothes, on the same scale.",
            ),
            active = true,
        ),
        Measure(
            "body-fat-percentage", MeasureGroup.BodyComposition, MeasureUnit.Percent, null,
            mapOf("pt-BR" to "Gordura corporal (%)", "en-US" to "Body fat (%)"),
            mapOf(
                "pt-BR" to "Valor informado por bioimpedância, avaliação profissional ou estimado pelas dobras cutâneas.",
                "en-US" to "Value from a bioimpedance scale, a professional assessment, or estimated from skinfolds.",
            ),
            active = true,
        ),
        Measure(
            "circumference-neck", MeasureGroup.Circumference, MeasureUnit.Cm, null,
            mapOf("pt-BR" to "Pescoço", "en-US" to "Neck"),
            mapOf(
                "pt-BR" to "Logo abaixo do pomo de Adão, fita perpendicular ao pescoço.",
                "en-US" to "Just below the Adam's apple, tape perpendicular to the neck.",
            ),
            active = true,
        ),
        Measure(
            "circumference-shoulders", MeasureGroup.Circumference, MeasureUnit.Cm, null,
            mapOf("pt-BR" to "Ombros", "en-US" to "Shoulders"),
            mapOf(
                "pt-BR" to "Na maior largura dos ombros, passando pelos deltoides, braços relaxados.",
                "en-US" to "At the widest point of the shoulders, over the deltoids, arms relaxed.",
            ),
            active = true,
        ),
        Measure(
            "circumference-chest", MeasureGroup.Circumference, MeasureUnit.Cm, null,
            mapOf("pt-BR" to "Peitoral", "en-US" to "Chest"),
            mapOf(
                "pt-BR" to "Na altura dos mamilos, ao fim de uma expiração normal.",
                "en-US" to "At nipple level, at the end of a normal breath out.",
            ),
            active = true,
        ),
        Measure(
            "circumference-waist", MeasureGroup.Circumference, MeasureUnit.Cm, null,
            mapOf("pt-BR" to "Cintura", "en-US" to "Waist"),
            mapOf(
                "pt-BR" to "Na parte mais estreita do tronco, entre a última costela e o osso do quadril.",
                "en-US" to "At the narrowest part of the torso, between the lowest rib and the hip bone.",
            ),
            active = true,
        ),
        Measure(
            "circumference-abdomen", MeasureGroup.Circumference, MeasureUnit.Cm, null,
            mapOf("pt-BR" to "Abdômen", "en-US" to "Abdomen"),
            mapOf(
                "pt-BR" to "Na altura do umbigo, abdômen relaxado, ao fim de uma expiração normal.",
                "en-US" to "At belly-button level, abdomen relaxed, at the end of a normal breath out.",
            ),
            active = true,
        ),
        Measure(
            "circumference-hips", MeasureGroup.Circumference, MeasureUnit.Cm, null,
            mapOf("pt-BR" to "Quadril", "en-US" to "Hips"),
            mapOf(
                "pt-BR" to "Na maior circunferência dos glúteos, pés juntos.",
                "en-US" to "At the widest part of the glutes, feet together.",
            ),
            active = true,
        ),
        Measure(
            "circumference-arm-relaxed-right", MeasureGroup.Circumference, MeasureUnit.Cm, Side.Right,
            mapOf("pt-BR" to "Braço relaxado direito", "en-US" to "Relaxed arm (right)"),
            mapOf(
                "pt-BR" to "No meio do braço, entre o ombro e o cotovelo, braço solto ao lado do corpo.",
                "en-US" to "Midway between shoulder and elbow, arm hanging by your side.",
            ),
            active = true,
        ),
        Measure(
            "circumference-arm-relaxed-left", MeasureGroup.Circumference, MeasureUnit.Cm, Side.Left,
            mapOf("pt-BR" to "Braço relaxado esquerdo", "en-US" to "Relaxed arm (left)"),
            mapOf(
                "pt-BR" to "No meio do braço, entre o ombro e o cotovelo, braço solto ao lado do corpo.",
                "en-US" to "Midway between shoulder and elbow, arm hanging by your side.",
            ),
            active = true,
        ),
        Measure(
            "circumference-arm-flexed-right", MeasureGroup.Circumference, MeasureUnit.Cm, Side.Right,
            mapOf("pt-BR" to "Braço contraído direito", "en-US" to "Flexed arm (right)"),
            mapOf(
                "pt-BR" to "Na maior circunferência do braço com o cotovelo dobrado a 90° e o bíceps contraído.",
                "en-US" to "At the largest point of the arm with the elbow bent at 90° and the biceps flexed.",
            ),
            active = true,
        ),
        Measure(
            "circumference-arm-flexed-left", MeasureGroup.Circumference, MeasureUnit.Cm, Side.Left,
            mapOf("pt-BR" to "Braço contraído esquerdo", "en-US" to "Flexed arm (left)"),
            mapOf(
                "pt-BR" to "Na maior circunferência do braço com o cotovelo dobrado a 90° e o bíceps contraído.",
                "en-US" to "At the largest point of the arm with the elbow bent at 90° and the biceps flexed.",
            ),
            active = true,
        ),
        Measure(
            "circumference-forearm-right", MeasureGroup.Circumference, MeasureUnit.Cm, Side.Right,
            mapOf("pt-BR" to "Antebraço direito", "en-US" to "Forearm (right)"),
            mapOf(
                "pt-BR" to "Na maior circunferência do antebraço, braço estendido e mão aberta.",
                "en-US" to "At the largest point of the forearm, arm straight and hand open.",
            ),
            active = true,
        ),
        Measure(
            "circumference-forearm-left", MeasureGroup.Circumference, MeasureUnit.Cm, Side.Left,
            mapOf("pt-BR" to "Antebraço esquerdo", "en-US" to "Forearm (left)"),
            mapOf(
                "pt-BR" to "Na maior circunferência do antebraço, braço estendido e mão aberta.",
                "en-US" to "At the largest point of the forearm, arm straight and hand open.",
            ),
            active = true,
        ),
        Measure(
            "circumference-thigh-right", MeasureGroup.Circumference, MeasureUnit.Cm, Side.Right,
            mapOf("pt-BR" to "Coxa direita", "en-US" to "Thigh (right)"),
            mapOf(
                "pt-BR" to "No meio da coxa, entre a dobra do quadril e o joelho, em pé com o peso nas duas pernas.",
                "en-US" to "Midway between hip crease and knee, standing with weight on both legs.",
            ),
            active = true,
        ),
        Measure(
            "circumference-thigh-left", MeasureGroup.Circumference, MeasureUnit.Cm, Side.Left,
            mapOf("pt-BR" to "Coxa esquerda", "en-US" to "Thigh (left)"),
            mapOf(
                "pt-BR" to "No meio da coxa, entre a dobra do quadril e o joelho, em pé com o peso nas duas pernas.",
                "en-US" to "Midway between hip crease and knee, standing with weight on both legs.",
            ),
            active = true,
        ),
        Measure(
            "circumference-calf-right", MeasureGroup.Circumference, MeasureUnit.Cm, Side.Right,
            mapOf("pt-BR" to "Panturrilha direita", "en-US" to "Calf (right)"),
            mapOf(
                "pt-BR" to "Na maior circunferência da panturrilha, em pé com o peso nas duas pernas.",
                "en-US" to "At the largest point of the calf, standing with weight on both legs.",
            ),
            active = true,
        ),
        Measure(
            "circumference-calf-left", MeasureGroup.Circumference, MeasureUnit.Cm, Side.Left,
            mapOf("pt-BR" to "Panturrilha esquerda", "en-US" to "Calf (left)"),
            mapOf(
                "pt-BR" to "Na maior circunferência da panturrilha, em pé com o peso nas duas pernas.",
                "en-US" to "At the largest point of the calf, standing with weight on both legs.",
            ),
            active = true,
        ),
        Measure(
            "skinfold-chest", MeasureGroup.Skinfold, MeasureUnit.Mm, null,
            mapOf("pt-BR" to "Peitoral", "en-US" to "Chest"),
            mapOf(
                "pt-BR" to "Lado direito do corpo; meça 3 vezes com o adipômetro e registre a média. Dobra diagonal entre a axila e o mamilo.",
                "en-US" to "Right side of the body; measure 3 times with calipers and log the average. Diagonal fold between the armpit and the nipple.",
            ),
            active = true,
        ),
        Measure(
            "skinfold-midaxillary", MeasureGroup.Skinfold, MeasureUnit.Mm, null,
            mapOf("pt-BR" to "Axilar média", "en-US" to "Midaxillary"),
            mapOf(
                "pt-BR" to "Lado direito do corpo; meça 3 vezes com o adipômetro e registre a média. Dobra vertical na linha do meio da axila, na altura do esterno.",
                "en-US" to "Right side of the body; measure 3 times with calipers and log the average. Vertical fold on the mid-armpit line, at breastbone level.",
            ),
            active = true,
        ),
        Measure(
            "skinfold-triceps", MeasureGroup.Skinfold, MeasureUnit.Mm, null,
            mapOf("pt-BR" to "Tríceps", "en-US" to "Triceps"),
            mapOf(
                "pt-BR" to "Lado direito do corpo; meça 3 vezes com o adipômetro e registre a média. Dobra vertical na parte de trás do braço, no meio entre ombro e cotovelo.",
                "en-US" to "Right side of the body; measure 3 times with calipers and log the average. Vertical fold on the back of the arm, midway between shoulder and elbow.",
            ),
            active = true,
        ),
        Measure(
            "skinfold-subscapular", MeasureGroup.Skinfold, MeasureUnit.Mm, null,
            mapOf("pt-BR" to "Subescapular", "en-US" to "Subscapular"),
            mapOf(
                "pt-BR" to "Lado direito do corpo; meça 3 vezes com o adipômetro e registre a média. Dobra diagonal logo abaixo da ponta da escápula.",
                "en-US" to "Right side of the body; measure 3 times with calipers and log the average. Diagonal fold just below the tip of the shoulder blade.",
            ),
            active = true,
        ),
        Measure(
            "skinfold-abdominal", MeasureGroup.Skinfold, MeasureUnit.Mm, null,
            mapOf("pt-BR" to "Abdominal", "en-US" to "Abdominal"),
            mapOf(
                "pt-BR" to "Lado direito do corpo; meça 3 vezes com o adipômetro e registre a média. Dobra vertical a 2 cm do lado do umbigo.",
                "en-US" to "Right side of the body; measure 3 times with calipers and log the average. Vertical fold 2 cm to the side of the belly button.",
            ),
            active = true,
        ),
        Measure(
            "skinfold-suprailiac", MeasureGroup.Skinfold, MeasureUnit.Mm, null,
            mapOf("pt-BR" to "Supra-ilíaca", "en-US" to "Suprailiac"),
            mapOf(
                "pt-BR" to "Lado direito do corpo; meça 3 vezes com o adipômetro e registre a média. Dobra diagonal logo acima do osso do quadril, na linha da axila.",
                "en-US" to "Right side of the body; measure 3 times with calipers and log the average. Diagonal fold just above the hip bone, in line with the armpit.",
            ),
            active = true,
        ),
        Measure(
            "skinfold-thigh", MeasureGroup.Skinfold, MeasureUnit.Mm, null,
            mapOf("pt-BR" to "Coxa", "en-US" to "Thigh"),
            mapOf(
                "pt-BR" to "Lado direito do corpo; meça 3 vezes com o adipômetro e registre a média. Dobra vertical na frente da coxa, no meio entre a dobra do quadril e o joelho.",
                "en-US" to "Right side of the body; measure 3 times with calipers and log the average. Vertical fold on the front of the thigh, midway between hip crease and knee.",
            ),
            active = true,
        ),
    )

    val protocols: List<Protocol> = listOf(
        Protocol(
            "jackson-pollock-3-male", Sex.Male,
            listOf("skinfold-chest", "skinfold-abdominal", "skinfold-thigh"),
            mapOf("pt-BR" to "3 dobras (Jackson e Pollock, homens)", "en-US" to "3-site skinfold (Jackson & Pollock, men)"),
        ),
        Protocol(
            "jackson-pollock-3-female", Sex.Female,
            listOf("skinfold-triceps", "skinfold-suprailiac", "skinfold-thigh"),
            mapOf("pt-BR" to "3 dobras (Jackson e Pollock, mulheres)", "en-US" to "3-site skinfold (Jackson & Pollock, women)"),
        ),
        Protocol(
            "jackson-pollock-7", null,
            listOf("skinfold-chest", "skinfold-midaxillary", "skinfold-triceps", "skinfold-subscapular", "skinfold-abdominal", "skinfold-suprailiac", "skinfold-thigh"),
            mapOf("pt-BR" to "7 dobras (Jackson e Pollock)", "en-US" to "7-site skinfold (Jackson & Pollock)"),
        ),
        Protocol(
            "circumferences-full", null,
            listOf("circumference-neck", "circumference-shoulders", "circumference-chest", "circumference-waist", "circumference-abdomen", "circumference-hips", "circumference-arm-relaxed-right", "circumference-arm-relaxed-left", "circumference-arm-flexed-right", "circumference-arm-flexed-left", "circumference-forearm-right", "circumference-forearm-left", "circumference-thigh-right", "circumference-thigh-left", "circumference-calf-right", "circumference-calf-left"),
            mapOf("pt-BR" to "Circunferências completas", "en-US" to "Full circumferences"),
        ),
    )

    private val byId = measures.associateBy { it.id }
    fun measure(id: String): Measure? = byId[id]
    fun protocol(id: String): Protocol? = protocols.firstOrNull { it.id == id }
}
