// GERADO por 01-requisitos-funcionais/_artefatos/_ferramentas/catalogo_de_textos.py a partir de
// 01-requisitos-funcionais/_artefatos/catalogo-de-textos/catalogo-de-textos.json. Não edite à mão: mude o catálogo e rode `gerar`.

export const PT_BR = {
  common: {
    loading: 'Carregando…',
    loadError: 'Não foi possível carregar',
  },
  nav: {
    recipes: 'Receitas',
  },
  recipes: {
    skeletonBody: 'Receitas da família. (esqueleto)',
    empty: 'Nenhuma receita ainda',
  },
};

export type Texts = typeof PT_BR;

export const EN_US: Texts = {
  common: {
    loading: 'Loading…',
    loadError: "Couldn't load",
  },
  nav: {
    recipes: 'Recipes',
  },
  recipes: {
    skeletonBody: "The family's recipes. (skeleton)",
    empty: 'No recipes yet',
  },
};
