// GERADO por 01-requisitos-funcionais/_artefatos/_ferramentas/catalogo_de_textos.py a partir de
// 01-requisitos-funcionais/_artefatos/catalogo-de-textos/catalogo-de-textos.json. Não edite à mão: mude o catálogo e rode `gerar`.

export const PT_BR = {
  common: {
    loading: 'Carregando…',
    loadError: 'Não foi possível carregar',
  },
  nav: {
    goals: 'Objetivos',
    measurements: 'Medidas',
  },
  goals: {
    skeletonBody: 'Objetivos e progresso. (esqueleto)',
    empty: 'Nenhum objetivo definido',
    measurementsEmpty: 'Nenhuma medida registrada',
  },
};

export type Texts = typeof PT_BR;

export const EN_US: Texts = {
  common: {
    loading: 'Loading…',
    loadError: "Couldn't load",
  },
  nav: {
    goals: 'Goals',
    measurements: 'Measurements',
  },
  goals: {
    skeletonBody: 'Goals and progress. (skeleton)',
    empty: 'No goals set',
    measurementsEmpty: 'No measurements recorded',
  },
};
