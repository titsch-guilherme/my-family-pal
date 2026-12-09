// GERADO por 01-requisitos-funcionais/_artefatos/_ferramentas/catalogo_de_textos.py a partir de
// 01-requisitos-funcionais/_artefatos/catalogo-de-textos/catalogo-de-textos.json. Não edite à mão: mude o catálogo e rode `gerar`.

export const PT_BR = {
  common: {
    loading: 'Carregando…',
    loadError: 'Não foi possível carregar',
  },
  nav: {
    foods: 'Alimentos',
  },
  foods: {
    skeletonBody: 'Catálogo de alimentos e macros por membro. (esqueleto)',
    empty: 'Nenhum alimento cadastrado',
  },
};

export type Texts = typeof PT_BR;

export const EN_US: Texts = {
  common: {
    loading: 'Loading…',
    loadError: "Couldn't load",
  },
  nav: {
    foods: 'Foods',
  },
  foods: {
    skeletonBody: 'Food catalog and macros per member. (skeleton)',
    empty: 'No foods yet',
  },
};
