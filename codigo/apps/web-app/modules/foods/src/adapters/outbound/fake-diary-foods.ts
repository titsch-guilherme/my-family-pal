// Foods of the diary example data that are not in the Alimentos prototype's list (Pão italiano, Requeijão, Banana…).
// The fake search shows them only when there is text, so the catalog list keeps the prototype's items.
// Values per 100 g follow the entries of ART-DADOS-EXEMPLO (2 fatias = 100 g = 228 kcal, and so on). Synthetic.

import type { FakeFood } from './fake-foods-gateway.ts';

const food = (foodId: string, name: string, category: string, per100: FakeFood['per100'], measures: FakeFood['measures'], extra: Partial<FakeFood> = {}): FakeFood => ({
  foodId,
  name,
  brand: null,
  barcode: null,
  state: 'solid',
  category,
  per100,
  nutrientsPer100: {},
  measures,
  allergens: [],
  notForDiets: [],
  verified: true,
  ...extra,
});

export const DIARY_FOODS: FakeFood[] = [
  food('alimento-pao-italiano', 'Pão italiano', 'bread-and-bakery', { kcal: 228, proteinG: 8, carbsG: 46, fatG: 1 }, [{ measureId: 'medida-fatia', kind: 'slice', baseAmount: 50 }], {
    allergens: ['wheat'],
    nutrientsPer100: { fiber: 2, sugars: 2, 'saturated-fat': 0.3, sodium: 480 },
  }),
  food('alimento-requeijao', 'Requeijão', 'dairy', { kcal: 426.7, proteinG: 10, carbsG: 6.67, fatG: 33.33 }, [
    { measureId: 'medida-colher-de-sopa', kind: 'custom', name: 'colher de sopa', baseAmount: 15 },
    { measureId: 'medida-colher-de-cha', kind: 'custom', name: 'colher de chá', baseAmount: 5 },
  ], { allergens: ['milk'] }),
  food('alimento-banana', 'Banana', 'fruits', { kcal: 93, proteinG: 1.16, carbsG: 24.42, fatG: 0 }, [{ measureId: 'medida-media', kind: 'medium', baseAmount: 86 }], {
    nutrientsPer100: { fiber: 2.33, sugars: 13.95, sodium: 1.16 },
  }),
  food('alimento-maca', 'Maçã', 'fruits', { kcal: 73.08, proteinG: 0.38, carbsG: 19.23, fatG: 0.23 }, [{ measureId: 'medida-media', kind: 'medium', baseAmount: 130 }], {
    nutrientsPer100: { fiber: 3.38, sugars: 14.62, sodium: 1.54 },
  }),
  food('alimento-granola', 'Granola', 'grains-and-cereals', { kcal: 433.33, proteinG: 10, carbsG: 66.67, fatG: 13.33 }, [{ measureId: 'medida-colher-de-sopa', kind: 'custom', name: 'colher de sopa', baseAmount: 10 }], {
    verified: false,
    allergens: ['wheat'],
  }),
  food('alimento-manteiga', 'Manteiga', 'dairy', { kcal: 717, proteinG: 0.9, carbsG: 0.1, fatG: 81 }, [{ measureId: 'medida-colher-de-cha', kind: 'custom', name: 'colher de chá', baseAmount: 5 }], {
    allergens: ['milk'],
  }),
  food('alimento-pacoca', 'Paçoca', 'sweets-and-desserts', { kcal: 500, proteinG: 15, carbsG: 50, fatG: 27.5 }, [{ measureId: 'medida-unidade', kind: 'unit', baseAmount: 20 }], {
    allergens: ['peanut'],
  }),
  // Branded product of Open Food Facts (Alimentos and AdicionarAlimento, state `detalheMarca`): 40 g = 180 kcal.
  food('off-00078000000017', 'Honey oat granola bar', 'snacks', { kcal: 450, proteinG: 8, carbsG: 65, fatG: 17.5 }, [{ measureId: 'off-porcao', kind: 'serving', baseAmount: 40 }], {
    brand: 'Green Field',
    barcode: '0078000000017',
    nutrientsPer100: { fiber: 6, sugars: 25, 'saturated-fat': 2.5, sodium: 350 },
    verified: false,
    dataSource: 'open-food-facts',
  }),
  // Ingredients of "Café com leite" (Alimentos, state `criarComposto`): 150 mL = 3 kcal, 50 mL = 31 kcal, 10 g = 39 kcal.
  food('alimento-cafe-coado', 'Café coado', 'beverages', { kcal: 2, proteinG: 0.1, carbsG: 0.3, fatG: 0 }, [], { state: 'liquid' }),
  food('alimento-leite-integral', 'Leite integral', 'dairy', { kcal: 62, proteinG: 3.2, carbsG: 4.8, fatG: 3.3 }, [], { state: 'liquid', allergens: ['milk'] }),
  food('alimento-acucar', 'Açúcar', 'sweets-and-desserts', { kcal: 387, proteinG: 0, carbsG: 100, fatG: 0 }, []),
  // Ingredients of "Carne moída refogada" (Alimentos, state `criarCompostoPorcoes`): 613.19 g and 865 kcal in the pot.
  food('alimento-carne-moida', 'Carne moída', 'beef', { kcal: 176, proteinG: 20.5, carbsG: 0, fatG: 10 }, [{ measureId: 'medida-libra', kind: 'custom', name: 'libra (454 g)', baseAmount: 453.59 }]),
  food('alimento-cebola', 'Cebola', 'vegetables', { kcal: 38, proteinG: 1.1, carbsG: 9, fatG: 0.1 }, [{ measureId: 'medida-unidade', kind: 'unit', baseAmount: 143 }]),
  food('alimento-sal', 'Sal', 'sauces-and-condiments', { kcal: 0, proteinG: 0, carbsG: 0, fatG: 0 }, [{ measureId: 'medida-colher-de-cha', kind: 'custom', name: 'colher de chá', baseAmount: 6 }]),
  food('alimento-pimenta-do-reino', 'Pimenta-do-reino', 'sauces-and-condiments', { kcal: 251, proteinG: 10.4, carbsG: 64, fatG: 3.3 }, [{ measureId: 'medida-colher-de-cha', kind: 'custom', name: 'colher de chá', baseAmount: 2.3 }]),
  food('alimento-paprica', 'Páprica', 'sauces-and-condiments', { kcal: 282, proteinG: 14.1, carbsG: 54, fatG: 13 }, [{ measureId: 'medida-colher-de-cha', kind: 'custom', name: 'colher de chá', baseAmount: 2.3 }]),
];
