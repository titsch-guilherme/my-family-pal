// Public account deletion page (RF-LND-LEGAL-004): informative only, no form, deletes nothing (RN-LND-LEGAL-005).
// What it says follows RN-IDF-AUTH-010, RF-IDF-FAMILIA-007 and RNF-PRIV-006 (RN-LND-LEGAL-008).

import type { Localized } from './locale.ts';

export interface DeleteAccountContent {
  readonly title: string;
  readonly lead: string;
  readonly steps: { readonly title: string; readonly items: readonly (readonly [strong: string, rest: string])[]; readonly web: string; readonly cta: string };
  readonly help: { readonly title: string; readonly body: string; readonly subject: string };
  readonly lastAdult: { readonly title: string; readonly body: string };
  readonly dependents: { readonly title: string; readonly body: string };
  readonly deleted: { readonly title: string; readonly items: readonly string[] };
  readonly kept: { readonly title: string; readonly items: readonly string[] };
  readonly deadline: string;
  readonly policyLink: string;
}

export const DELETE_ACCOUNT: Localized<DeleteAccountContent> = {
  'en-US': {
    title: 'How to delete your account',
    lead: 'You can delete your My Family Pal account at any time, in the app or in your browser. It takes less than a minute.',
    steps: {
      title: 'In the app or in your browser',
      items: [
        ['Open My Family Pal', 'and tap your photo to go to your Profile.'],
        ['Tap Delete account', 'at the bottom of the screen.'],
        ['Read what will be deleted', 'and confirm it’s you: sign in with Google again or, if you use an email and password, enter your current password. You’ll be signed out right away.'],
      ],
      web: 'No app on this device? The same steps work at my-family-pal.com/app.',
      cta: 'Delete in your browser',
    },
    help: {
      title: 'Can’t sign in?',
      body: 'Email us from the address of your My Family Pal account and ask us to delete it. We’ll confirm by email when it’s done.',
      subject: 'Delete my account',
    },
    lastAdult: {
      title: 'If you’re the only administrator or the only active adult',
      body: 'Deleting your account deletes the whole family, including the kids’ profiles. To keep the family, make another adult an administrator first.',
    },
    dependents: {
      title: 'Deleting a child’s data',
      body: 'A dependent’s profile is removed by an administrator on the Family screen. A dependent with a linked Google account doesn’t delete their own account: an administrator removes the profile.',
    },
    deleted: { title: 'What is deleted', items: ['Your account and your sign-in', 'Your goals, workouts, weight and measurements', 'Your messages with the assistant', 'Your membership in the family'] },
    kept: { title: 'What may be kept', items: ['Recipes and menus you created stay with the family', 'Records the law requires, only for the required time', 'Anonymous usage statistics that don’t identify you'] },
    deadline: 'How long deletion takes is set out in the Privacy Policy.',
    policyLink: 'Account deletion and retention',
  },
  'pt-BR': {
    title: 'Como excluir sua conta',
    lead: 'Você pode excluir sua conta do My Family Pal quando quiser, pelo app ou pelo navegador. Leva menos de um minuto.',
    steps: {
      title: 'Pelo app ou pelo navegador',
      items: [
        ['Abra o My Family Pal', 'e toque na sua foto para ir ao seu Perfil.'],
        ['Toque em Excluir conta', 'no fim da tela.'],
        ['Leia o que será excluído', 'e confirme que é você: entre de novo com o Google ou, se você entra com e-mail e senha, digite a sua senha atual. Você sai da conta na hora.'],
      ],
      web: 'Sem o app neste aparelho? Os mesmos passos valem em my-family-pal.com/app.',
      cta: 'Excluir pelo navegador',
    },
    help: {
      title: 'Não consegue entrar?',
      body: 'Escreva para nós a partir do e-mail da sua conta do My Family Pal e peça a exclusão. Confirmamos por e-mail quando terminar.',
      subject: 'Excluir minha conta',
    },
    lastAdult: {
      title: 'Se você é o único administrador ou o único adulto ativo',
      body: 'Excluir a sua conta exclui a família inteira, inclusive os perfis das crianças. Para manter a família, torne outro adulto administrador antes.',
    },
    dependents: {
      title: 'Excluir os dados de uma criança',
      body: 'O perfil de um dependente é removido por um administrador na tela Família. Um dependente com conta Google vinculada não exclui a própria conta: um administrador remove o perfil.',
    },
    deleted: { title: 'O que é excluído', items: ['Sua conta e o seu acesso', 'Suas metas, treinos, peso e medidas', 'Suas conversas com o assistente', 'Sua participação na família'] },
    kept: { title: 'O que pode ser mantido', items: ['Receitas e cardápios que você criou continuam com a família', 'Registros exigidos por lei, só pelo prazo exigido', 'Estatísticas de uso anônimas, que não identificam você'] },
    deadline: 'O prazo da exclusão está na Política de privacidade.',
    policyLink: 'Exclusão da conta e retenção',
  },
};
