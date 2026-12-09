// Conteúdo PLACEHOLDER (pt-BR), derivado de 00-visao/proposta-de-valor e 05-design/marca. Texto final: pergunta em aberto (README do app).
// Dados puros: sem React, sem I/O.

export const BRAND = {
  name: 'My Family Pal',
  tagline: 'A rotina da família, num só lugar.',
  value:
    'O lugar único onde a família planeja e acompanha tudo o que a casa precisa, com um assistente que faz por você o que você faria nas telas.',
} as const;

export interface Feature {
  readonly id: string;
  readonly title: string;
  readonly summary: string;
  /** Design system accent (ADR-0026). Names come from the `05-design` tokens and are still in Portuguese (rename tracked in PQ-239). */
  readonly accent?: 'alimentacao' | 'saude' | 'assistente';
}

export const FEATURES: readonly Feature[] = [
  {
    id: 'family',
    title: 'A família é a unidade',
    summary: 'Crie a família, convide por um link compartilhado pelo próprio celular e inclua dependentes com perfil gerenciado pelo responsável.',
  },
  {
    id: 'nutrition',
    title: 'Alimentação',
    summary: 'Um cardápio semanal único que atende metas diferentes com a mesma refeição, com as receitas que a família já faz.',
    accent: 'alimentacao',
  },
  {
    id: 'health',
    title: 'Saúde e exercícios',
    summary: 'Treinos, objetivos e registros de peso e medidas de cada membro, ligados à rotina da casa.',
    accent: 'saude',
  },
  {
    id: 'assistant',
    title: 'Assistente que opera por conversa',
    summary: 'Tudo o que se faz nas telas pode ser feito pelo assistente, com as mesmas permissões de quem conversa com ele e confirmação antes de ações sensíveis.',
    accent: 'assistente',
  },
];

export const PRINCIPLES: readonly string[] = [
  'Entrada sem atrito: login com conta Google e convite por link.',
  'Cuidado com o que é sensível: saúde e dados de dependentes têm proteção reforçada.',
  'Quem organiza não carrega tudo sozinho: o trabalho da casa é distribuído entre os membros.',
];

export interface LegalSection {
  readonly heading: string;
  readonly body: string;
}

export const PRIVACY_SECTIONS: readonly LegalSection[] = [
  { heading: 'O que coletamos', body: 'Texto provisório. A política definitiva será redigida com apoio jurídico (LGPD e COPPA quando aplicável).' },
  { heading: 'Dados de saúde e de dependentes', body: 'Texto provisório. Esses dados recebem proteção reforçada e só são visíveis a quem a família autorizar.' },
  { heading: 'Seus direitos', body: 'Texto provisório. Você poderá solicitar acesso, correção e exclusão dos seus dados e da sua conta.' },
];

export const TERMS_SECTIONS: readonly LegalSection[] = [
  { heading: 'Uso do serviço', body: 'Texto provisório. Os termos definitivos serão publicados antes do lançamento.' },
  { heading: 'Contas e famílias', body: 'Texto provisório. O acesso é por conta Google; dependentes têm perfil gerenciado por um responsável.' },
  { heading: 'Limites', body: 'Texto provisório. O produto não substitui orientação de profissionais de saúde.' },
];
