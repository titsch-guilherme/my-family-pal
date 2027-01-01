// Example data of the Alimentos prototype (ART-DADOS-EXEMPLO, 02-alimentacao.json; base items as in
// servico-alimentacao/seed/base-catalog.json). Synthetic: no real data.

import type { FakeFood } from './fake-foods-gateway.ts';

export const BASE_FOODS: FakeFood[] = [
  {
    "foodId": "alimento-iogurte-natural-integral",
    "name": "Iogurte natural integral",
    "brand": null,
    "barcode": "7891234567895",
    "state": "solid",
    "category": "dairy",
    "per100": {
      "kcal": 61,
      "proteinG": 3.5,
      "carbsG": 4.7,
      "fatG": 2.9
    },
    "nutrientsPer100": {
      "fiber": 0,
      "sugars": 4.7,
      "saturated-fat": 1.88,
      "unsaturated-fat": 0.82,
      "cholesterol": 12.94,
      "sodium": 50,
      "potassium": 152.94
    },
    "measures": [
      {
        "kind": "serving",
        "baseAmount": 170,
        "measureId": "medida-pote",
        "name": "pote"
      },
      {
        "kind": "custom",
        "baseAmount": 15,
        "measureId": "medida-colher-de-sopa",
        "name": "colher de sopa"
      },
      {
        "kind": "custom",
        "baseAmount": 240,
        "measureId": "medida-xicara",
        "name": "xícara"
      }
    ],
    "allergens": [
      "milk"
    ],
    "notForDiets": [],
    "verified": true
  },
  {
    "foodId": "alimento-suco-de-laranja",
    "name": "Suco de laranja",
    "brand": null,
    "barcode": null,
    "state": "liquid",
    "category": "beverages",
    "per100": {
      "kcal": 45,
      "proteinG": 0.7,
      "carbsG": 10.4,
      "fatG": 0.2
    },
    "nutrientsPer100": {
      "sugars": 8.4,
      "potassium": 200
    },
    "measures": [
      {
        "kind": "serving",
        "baseAmount": 250,
        "measureId": "medida-copo",
        "name": "copo"
      },
      {
        "kind": "custom",
        "baseAmount": 240,
        "measureId": "medida-xicara",
        "name": "xícara"
      }
    ],
    "allergens": [],
    "notForDiets": [],
    "verified": false
  },
  {
    "foodId": "alimento-arroz-branco-cozido",
    "name": "Arroz branco cozido",
    "brand": null,
    "barcode": null,
    "state": "solid",
    "category": "grains-and-cereals",
    "per100": {
      "kcal": 128,
      "proteinG": 2.5,
      "carbsG": 28,
      "fatG": 0.2
    },
    "nutrientsPer100": {
      "fiber": 1.6,
      "sodium": 1
    },
    "measures": [
      {
        "kind": "serving",
        "baseAmount": 90,
        "measureId": "medida-escumadeira",
        "name": "escumadeira"
      },
      {
        "kind": "custom",
        "baseAmount": 25,
        "measureId": "medida-colher-de-sopa",
        "name": "colher de sopa"
      }
    ],
    "allergens": [],
    "notForDiets": [],
    "verified": true
  },
  {
    "foodId": "alimento-iogurte-grego-natural",
    "name": "Iogurte grego natural",
    "brand": null,
    "barcode": null,
    "state": "solid",
    "category": "dairy",
    "per100": {
      "kcal": 97.0,
      "proteinG": 9.0,
      "carbsG": 4.0,
      "fatG": 5.0
    },
    "nutrientsPer100": {},
    "measures": [
      {
        "kind": "serving",
        "baseAmount": 100,
        "measureId": "medida-pote",
        "name": "pote"
      }
    ],
    "allergens": [
      "milk"
    ],
    "notForDiets": [],
    "verified": true
  },
  {
    "foodId": "alimento-iogurte-desnatado",
    "name": "Iogurte desnatado",
    "brand": null,
    "barcode": null,
    "state": "solid",
    "category": "dairy",
    "per100": {
      "kcal": 41.2,
      "proteinG": 4.1,
      "carbsG": 5.9,
      "fatG": 0.0
    },
    "nutrientsPer100": {},
    "measures": [
      {
        "kind": "serving",
        "baseAmount": 170,
        "measureId": "medida-pote",
        "name": "pote"
      }
    ],
    "allergens": [
      "milk"
    ],
    "notForDiets": [],
    "verified": true
  },
  {
    "foodId": "alimento-feijao-carioca-cozido",
    "name": "Feijão carioca cozido",
    "brand": null,
    "barcode": null,
    "state": "solid",
    "category": "legumes",
    "per100": {
      "kcal": 75.6,
      "proteinG": 4.7,
      "carbsG": 14.0,
      "fatG": 0.0
    },
    "nutrientsPer100": {
      "fiber": 8.14
    },
    "measures": [
      {
        "kind": "serving",
        "baseAmount": 86,
        "measureId": "medida-concha",
        "name": "concha"
      }
    ],
    "allergens": [],
    "notForDiets": [],
    "verified": true
  },
  {
    "foodId": "alimento-peito-de-frango-grelhado",
    "name": "Peito de frango grelhado",
    "brand": null,
    "barcode": null,
    "state": "solid",
    "category": "poultry",
    "per100": {
      "kcal": 165.0,
      "proteinG": 31.0,
      "carbsG": 0.0,
      "fatG": 4.0
    },
    "nutrientsPer100": {},
    "measures": [
      {
        "kind": "serving",
        "baseAmount": 100,
        "measureId": "medida-filé",
        "name": "filé"
      }
    ],
    "allergens": [],
    "notForDiets": ["vegetarian", "vegan"],
    "verified": true
  }
];

export const FAMILY_FOODS: FakeFood[] = [
  {
    "foodId": "alimento-pao-de-queijo-da-vo",
    "name": "Pão de queijo da vó",
    "brand": null,
    "barcode": null,
    "state": "solid",
    "category": "bread-and-bakery",
    "per100": {
      "kcal": 300,
      "proteinG": 7.5,
      "carbsG": 35,
      "fatG": 15
    },
    "nutrientsPer100": {},
    "measures": [
      {
        "measureId": "medida-unidade",
        "kind": "unit",
        "name": "unidade",
        "baseAmount": 40
      },
      {
        "measureId": "medida-unidade-pequena",
        "kind": "small",
        "name": "unidade pequena",
        "baseAmount": 20
      }
    ],
    "allergens": [
      "milk",
      "egg"
    ],
    "notForDiets": [
      "vegan"
    ],
    "verified": false,
    "createdBy": "marina",
    "createdAt": "2026-11-03T22:20:00.000Z",
    "fromBaseFoodId": null
  },
  {
    "foodId": "alimento-iogurte-de-morango-da-lia",
    "name": "Iogurte de morango da Lia",
    "brand": null,
    "barcode": null,
    "state": "solid",
    "category": "dairy",
    "per100": {
      "kcal": 90,
      "proteinG": 2.7,
      "carbsG": 14,
      "fatG": 2
    },
    "nutrientsPer100": {},
    "measures": [
      {
        "measureId": "medida-copo",
        "kind": "custom",
        "name": "copo",
        "baseAmount": 150
      }
    ],
    "allergens": [
      "milk"
    ],
    "notForDiets": [
      "vegan"
    ],
    "verified": false,
    "createdBy": "guilherme",
    "createdAt": "2026-11-20T12:00:00.000Z",
    "fromBaseFoodId": null
  },
  {
    "foodId": "alimento-granola-caseira",
    "name": "Granola caseira",
    "brand": null,
    "barcode": null,
    "state": "solid",
    "category": "grains-and-cereals",
    "per100": {
      "kcal": 433.3,
      "proteinG": 10,
      "carbsG": 66.7,
      "fatG": 13.3
    },
    "nutrientsPer100": {
      "fiber": 6.67
    },
    "measures": [
      {
        "measureId": "medida-3-colheres",
        "kind": "custom",
        "name": "colheres de sopa",
        "baseAmount": 30
      }
    ],
    "allergens": [
      "tree-nuts"
    ],
    "notForDiets": [],
    "verified": false,
    "createdBy": "marina",
    "createdAt": "2026-10-12T12:00:00.000Z",
    "fromBaseFoodId": null,
    "defaultQuantity": 3
  }
];
