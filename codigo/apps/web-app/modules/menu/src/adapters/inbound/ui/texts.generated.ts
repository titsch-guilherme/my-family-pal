// GERADO por 01-requisitos-funcionais/_artefatos/_ferramentas/catalogo_de_textos.py a partir de
// 01-requisitos-funcionais/_artefatos/catalogo-de-textos/catalogo-de-textos.json. Não edite à mão: mude o catálogo e rode `gerar`.

export const PT_BR = {
  common: {
    loading: 'Carregando…',
    loadError: 'Não foi possível carregar',
  },
  nav: {
    menu: 'Alimentação',
  },
  menu: {
    skeletonBody: 'Cardápio semanal da família. (esqueleto)',
    empty: 'Cardápio da semana vazio',
  },
};

export type Texts = typeof PT_BR;

export const EN_US: Texts = {
  common: {
    loading: 'Loading…',
    loadError: "Couldn't load",
  },
  nav: {
    menu: 'Food',
  },
  menu: {
    skeletonBody: "The family's weekly menu. (skeleton)",
    empty: "This week's menu is empty",
  },
};
