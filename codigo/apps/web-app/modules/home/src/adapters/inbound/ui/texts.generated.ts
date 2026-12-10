// GERADO por 01-requisitos-funcionais/_artefatos/_ferramentas/catalogo_de_textos.py a partir de
// 01-requisitos-funcionais/_artefatos/catalogo-de-textos/catalogo-de-textos.json. Não edite à mão: mude o catálogo e rode `gerar`.

export const PT_BR = {
  common: {
    loading: 'Carregando…',
    loadError: 'Não foi possível carregar',
  },
  nav: {
    home: 'Início',
  },
  home: {
    skeletonBody: 'Painel do dia da família. (esqueleto)',
    empty: 'Nada planejado para hoje',
  },
};

export type Texts = typeof PT_BR;

export const EN_US: Texts = {
  common: {
    loading: 'Loading…',
    loadError: "Couldn't load",
  },
  nav: {
    home: 'Home',
  },
  home: {
    skeletonBody: "The family's daily dashboard. (skeleton)",
    empty: 'Nothing planned for today',
  },
};
