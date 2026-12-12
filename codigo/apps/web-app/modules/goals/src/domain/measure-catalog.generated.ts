// GERADO por codigo/apps/web-app/modules/goals/scripts/generate-measure-catalog.mjs a partir de
// 01-requisitos-funcionais/_artefatos/catalogo-de-medidas/catalogo-de-medidas.json (ART-MEDIDAS). Não edite à mão.

import type { MeasureCatalog } from './measures.ts';

export const MEASURE_CATALOG: MeasureCatalog = {
  "version": "2026-12-10",
  "groups": [
    {
      "id": "body_weight",
      "name": {
        "pt-BR": "Peso corporal",
        "en-US": "Body weight"
      }
    },
    {
      "id": "body_composition",
      "name": {
        "pt-BR": "Composição corporal",
        "en-US": "Body composition"
      }
    },
    {
      "id": "circumference",
      "name": {
        "pt-BR": "Circunferências",
        "en-US": "Circumferences"
      }
    },
    {
      "id": "skinfold",
      "name": {
        "pt-BR": "Dobras cutâneas",
        "en-US": "Skinfolds"
      }
    }
  ],
  "units": [
    {
      "id": "kg",
      "symbol": "kg",
      "metric": "kg",
      "imperial": "lb"
    },
    {
      "id": "cm",
      "symbol": "cm",
      "metric": "cm",
      "imperial": "in"
    },
    {
      "id": "mm",
      "symbol": "mm",
      "metric": "mm",
      "imperial": "mm"
    },
    {
      "id": "percent",
      "symbol": "%",
      "metric": "%",
      "imperial": "%"
    }
  ],
  "measures": [
    {
      "id": "body-weight",
      "group": "body_weight",
      "unit": "kg",
      "name": {
        "pt-BR": "Peso",
        "en-US": "Weight"
      },
      "howTo": {
        "pt-BR": "Pela manhã, em jejum, depois de ir ao banheiro, com pouca roupa, na mesma balança.",
        "en-US": "In the morning, fasted, after using the bathroom, wearing light clothes, on the same scale."
      },
      "side": null,
      "status": "active"
    },
    {
      "id": "body-fat-percentage",
      "group": "body_composition",
      "unit": "percent",
      "name": {
        "pt-BR": "Gordura corporal (%)",
        "en-US": "Body fat (%)"
      },
      "howTo": {
        "pt-BR": "Valor informado por bioimpedância, avaliação profissional ou estimado pelas dobras cutâneas.",
        "en-US": "Value from a bioimpedance scale, a professional assessment, or estimated from skinfolds."
      },
      "side": null,
      "status": "active"
    },
    {
      "id": "circumference-neck",
      "group": "circumference",
      "unit": "cm",
      "name": {
        "pt-BR": "Pescoço",
        "en-US": "Neck"
      },
      "howTo": {
        "pt-BR": "Logo abaixo do pomo de Adão, fita perpendicular ao pescoço.",
        "en-US": "Just below the Adam's apple, tape perpendicular to the neck."
      },
      "side": null,
      "status": "active"
    },
    {
      "id": "circumference-shoulders",
      "group": "circumference",
      "unit": "cm",
      "name": {
        "pt-BR": "Ombros",
        "en-US": "Shoulders"
      },
      "howTo": {
        "pt-BR": "Na maior largura dos ombros, passando pelos deltoides, braços relaxados.",
        "en-US": "At the widest point of the shoulders, over the deltoids, arms relaxed."
      },
      "side": null,
      "status": "active"
    },
    {
      "id": "circumference-chest",
      "group": "circumference",
      "unit": "cm",
      "name": {
        "pt-BR": "Peitoral",
        "en-US": "Chest"
      },
      "howTo": {
        "pt-BR": "Na altura dos mamilos, ao fim de uma expiração normal.",
        "en-US": "At nipple level, at the end of a normal breath out."
      },
      "side": null,
      "status": "active"
    },
    {
      "id": "circumference-waist",
      "group": "circumference",
      "unit": "cm",
      "name": {
        "pt-BR": "Cintura",
        "en-US": "Waist"
      },
      "howTo": {
        "pt-BR": "Na parte mais estreita do tronco, entre a última costela e o osso do quadril.",
        "en-US": "At the narrowest part of the torso, between the lowest rib and the hip bone."
      },
      "side": null,
      "status": "active"
    },
    {
      "id": "circumference-abdomen",
      "group": "circumference",
      "unit": "cm",
      "name": {
        "pt-BR": "Abdômen",
        "en-US": "Abdomen"
      },
      "howTo": {
        "pt-BR": "Na altura do umbigo, abdômen relaxado, ao fim de uma expiração normal.",
        "en-US": "At belly-button level, abdomen relaxed, at the end of a normal breath out."
      },
      "side": null,
      "status": "active"
    },
    {
      "id": "circumference-hips",
      "group": "circumference",
      "unit": "cm",
      "name": {
        "pt-BR": "Quadril",
        "en-US": "Hips"
      },
      "howTo": {
        "pt-BR": "Na maior circunferência dos glúteos, pés juntos.",
        "en-US": "At the widest part of the glutes, feet together."
      },
      "side": null,
      "status": "active"
    },
    {
      "id": "circumference-arm-relaxed-right",
      "group": "circumference",
      "unit": "cm",
      "name": {
        "pt-BR": "Braço relaxado direito",
        "en-US": "Relaxed arm (right)"
      },
      "howTo": {
        "pt-BR": "No meio do braço, entre o ombro e o cotovelo, braço solto ao lado do corpo.",
        "en-US": "Midway between shoulder and elbow, arm hanging by your side."
      },
      "side": "right",
      "status": "active"
    },
    {
      "id": "circumference-arm-relaxed-left",
      "group": "circumference",
      "unit": "cm",
      "name": {
        "pt-BR": "Braço relaxado esquerdo",
        "en-US": "Relaxed arm (left)"
      },
      "howTo": {
        "pt-BR": "No meio do braço, entre o ombro e o cotovelo, braço solto ao lado do corpo.",
        "en-US": "Midway between shoulder and elbow, arm hanging by your side."
      },
      "side": "left",
      "status": "active"
    },
    {
      "id": "circumference-arm-flexed-right",
      "group": "circumference",
      "unit": "cm",
      "name": {
        "pt-BR": "Braço contraído direito",
        "en-US": "Flexed arm (right)"
      },
      "howTo": {
        "pt-BR": "Na maior circunferência do braço com o cotovelo dobrado a 90° e o bíceps contraído.",
        "en-US": "At the largest point of the arm with the elbow bent at 90° and the biceps flexed."
      },
      "side": "right",
      "status": "active"
    },
    {
      "id": "circumference-arm-flexed-left",
      "group": "circumference",
      "unit": "cm",
      "name": {
        "pt-BR": "Braço contraído esquerdo",
        "en-US": "Flexed arm (left)"
      },
      "howTo": {
        "pt-BR": "Na maior circunferência do braço com o cotovelo dobrado a 90° e o bíceps contraído.",
        "en-US": "At the largest point of the arm with the elbow bent at 90° and the biceps flexed."
      },
      "side": "left",
      "status": "active"
    },
    {
      "id": "circumference-forearm-right",
      "group": "circumference",
      "unit": "cm",
      "name": {
        "pt-BR": "Antebraço direito",
        "en-US": "Forearm (right)"
      },
      "howTo": {
        "pt-BR": "Na maior circunferência do antebraço, braço estendido e mão aberta.",
        "en-US": "At the largest point of the forearm, arm straight and hand open."
      },
      "side": "right",
      "status": "active"
    },
    {
      "id": "circumference-forearm-left",
      "group": "circumference",
      "unit": "cm",
      "name": {
        "pt-BR": "Antebraço esquerdo",
        "en-US": "Forearm (left)"
      },
      "howTo": {
        "pt-BR": "Na maior circunferência do antebraço, braço estendido e mão aberta.",
        "en-US": "At the largest point of the forearm, arm straight and hand open."
      },
      "side": "left",
      "status": "active"
    },
    {
      "id": "circumference-thigh-right",
      "group": "circumference",
      "unit": "cm",
      "name": {
        "pt-BR": "Coxa direita",
        "en-US": "Thigh (right)"
      },
      "howTo": {
        "pt-BR": "No meio da coxa, entre a dobra do quadril e o joelho, em pé com o peso nas duas pernas.",
        "en-US": "Midway between hip crease and knee, standing with weight on both legs."
      },
      "side": "right",
      "status": "active"
    },
    {
      "id": "circumference-thigh-left",
      "group": "circumference",
      "unit": "cm",
      "name": {
        "pt-BR": "Coxa esquerda",
        "en-US": "Thigh (left)"
      },
      "howTo": {
        "pt-BR": "No meio da coxa, entre a dobra do quadril e o joelho, em pé com o peso nas duas pernas.",
        "en-US": "Midway between hip crease and knee, standing with weight on both legs."
      },
      "side": "left",
      "status": "active"
    },
    {
      "id": "circumference-calf-right",
      "group": "circumference",
      "unit": "cm",
      "name": {
        "pt-BR": "Panturrilha direita",
        "en-US": "Calf (right)"
      },
      "howTo": {
        "pt-BR": "Na maior circunferência da panturrilha, em pé com o peso nas duas pernas.",
        "en-US": "At the largest point of the calf, standing with weight on both legs."
      },
      "side": "right",
      "status": "active"
    },
    {
      "id": "circumference-calf-left",
      "group": "circumference",
      "unit": "cm",
      "name": {
        "pt-BR": "Panturrilha esquerda",
        "en-US": "Calf (left)"
      },
      "howTo": {
        "pt-BR": "Na maior circunferência da panturrilha, em pé com o peso nas duas pernas.",
        "en-US": "At the largest point of the calf, standing with weight on both legs."
      },
      "side": "left",
      "status": "active"
    },
    {
      "id": "skinfold-chest",
      "group": "skinfold",
      "unit": "mm",
      "name": {
        "pt-BR": "Peitoral",
        "en-US": "Chest"
      },
      "howTo": {
        "pt-BR": "Lado direito do corpo; meça 3 vezes com o adipômetro e registre a média. Dobra diagonal entre a axila e o mamilo.",
        "en-US": "Right side of the body; measure 3 times with calipers and log the average. Diagonal fold between the armpit and the nipple."
      },
      "side": null,
      "status": "active"
    },
    {
      "id": "skinfold-midaxillary",
      "group": "skinfold",
      "unit": "mm",
      "name": {
        "pt-BR": "Axilar média",
        "en-US": "Midaxillary"
      },
      "howTo": {
        "pt-BR": "Lado direito do corpo; meça 3 vezes com o adipômetro e registre a média. Dobra vertical na linha do meio da axila, na altura do esterno.",
        "en-US": "Right side of the body; measure 3 times with calipers and log the average. Vertical fold on the mid-armpit line, at breastbone level."
      },
      "side": null,
      "status": "active"
    },
    {
      "id": "skinfold-triceps",
      "group": "skinfold",
      "unit": "mm",
      "name": {
        "pt-BR": "Tríceps",
        "en-US": "Triceps"
      },
      "howTo": {
        "pt-BR": "Lado direito do corpo; meça 3 vezes com o adipômetro e registre a média. Dobra vertical na parte de trás do braço, no meio entre ombro e cotovelo.",
        "en-US": "Right side of the body; measure 3 times with calipers and log the average. Vertical fold on the back of the arm, midway between shoulder and elbow."
      },
      "side": null,
      "status": "active"
    },
    {
      "id": "skinfold-subscapular",
      "group": "skinfold",
      "unit": "mm",
      "name": {
        "pt-BR": "Subescapular",
        "en-US": "Subscapular"
      },
      "howTo": {
        "pt-BR": "Lado direito do corpo; meça 3 vezes com o adipômetro e registre a média. Dobra diagonal logo abaixo da ponta da escápula.",
        "en-US": "Right side of the body; measure 3 times with calipers and log the average. Diagonal fold just below the tip of the shoulder blade."
      },
      "side": null,
      "status": "active"
    },
    {
      "id": "skinfold-abdominal",
      "group": "skinfold",
      "unit": "mm",
      "name": {
        "pt-BR": "Abdominal",
        "en-US": "Abdominal"
      },
      "howTo": {
        "pt-BR": "Lado direito do corpo; meça 3 vezes com o adipômetro e registre a média. Dobra vertical a 2 cm do lado do umbigo.",
        "en-US": "Right side of the body; measure 3 times with calipers and log the average. Vertical fold 2 cm to the side of the belly button."
      },
      "side": null,
      "status": "active"
    },
    {
      "id": "skinfold-suprailiac",
      "group": "skinfold",
      "unit": "mm",
      "name": {
        "pt-BR": "Supra-ilíaca",
        "en-US": "Suprailiac"
      },
      "howTo": {
        "pt-BR": "Lado direito do corpo; meça 3 vezes com o adipômetro e registre a média. Dobra diagonal logo acima do osso do quadril, na linha da axila.",
        "en-US": "Right side of the body; measure 3 times with calipers and log the average. Diagonal fold just above the hip bone, in line with the armpit."
      },
      "side": null,
      "status": "active"
    },
    {
      "id": "skinfold-thigh",
      "group": "skinfold",
      "unit": "mm",
      "name": {
        "pt-BR": "Coxa",
        "en-US": "Thigh"
      },
      "howTo": {
        "pt-BR": "Lado direito do corpo; meça 3 vezes com o adipômetro e registre a média. Dobra vertical na frente da coxa, no meio entre a dobra do quadril e o joelho.",
        "en-US": "Right side of the body; measure 3 times with calipers and log the average. Vertical fold on the front of the thigh, midway between hip crease and knee."
      },
      "side": null,
      "status": "active"
    }
  ],
  "protocols": [
    {
      "id": "jackson-pollock-3-male",
      "name": {
        "pt-BR": "3 dobras (Jackson e Pollock, homens)",
        "en-US": "3-site skinfold (Jackson & Pollock, men)"
      },
      "sex": "male",
      "measures": [
        "skinfold-chest",
        "skinfold-abdominal",
        "skinfold-thigh"
      ]
    },
    {
      "id": "jackson-pollock-3-female",
      "name": {
        "pt-BR": "3 dobras (Jackson e Pollock, mulheres)",
        "en-US": "3-site skinfold (Jackson & Pollock, women)"
      },
      "sex": "female",
      "measures": [
        "skinfold-triceps",
        "skinfold-suprailiac",
        "skinfold-thigh"
      ]
    },
    {
      "id": "jackson-pollock-7",
      "name": {
        "pt-BR": "7 dobras (Jackson e Pollock)",
        "en-US": "7-site skinfold (Jackson & Pollock)"
      },
      "sex": "any",
      "measures": [
        "skinfold-chest",
        "skinfold-midaxillary",
        "skinfold-triceps",
        "skinfold-subscapular",
        "skinfold-abdominal",
        "skinfold-suprailiac",
        "skinfold-thigh"
      ]
    },
    {
      "id": "circumferences-full",
      "name": {
        "pt-BR": "Circunferências completas",
        "en-US": "Full circumferences"
      },
      "sex": "any",
      "measures": [
        "circumference-neck",
        "circumference-shoulders",
        "circumference-chest",
        "circumference-waist",
        "circumference-abdomen",
        "circumference-hips",
        "circumference-arm-relaxed-right",
        "circumference-arm-relaxed-left",
        "circumference-arm-flexed-right",
        "circumference-arm-flexed-left",
        "circumference-forearm-right",
        "circumference-forearm-left",
        "circumference-thigh-right",
        "circumference-thigh-left",
        "circumference-calf-right",
        "circumference-calf-left"
      ]
    }
  ]
};
