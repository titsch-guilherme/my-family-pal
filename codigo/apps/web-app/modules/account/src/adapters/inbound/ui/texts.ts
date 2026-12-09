// Texts of the account screens in pt-BR and en-US (primary), from the approved prototypes (Termos, Login,
// PerfilAdulto). `t` follows the UI language (`<html lang>`, RNF-I18N-001).
import { localized } from '@mfp/web-navigation';

type Catalog<T> = T extends string
  ? string
  : T extends (...args: infer A) => infer R
    ? (...args: A) => Catalog<R>
    : T extends readonly unknown[]
      ? { readonly [I in keyof T]: Catalog<T[I]> }
      : { readonly [K in keyof T]: Catalog<T[K]> };

const ptBR = {
  start: { loading: 'Abrindo sua conta', error: 'Não foi possível abrir sua conta', retry: 'Tentar de novo' },
  terms: {
    brand: 'My Family Pal',
    hello: (name: string) => `Olá, ${name}`,
    title: 'Antes de começar',
    lead: 'Para criar sua conta, leia e aceite os Termos de Uso e a Política de Privacidade.',
    terms: 'Termos de Uso',
    policy: 'Política de Privacidade',
    version: 'Versão 1',
    pending: 'Os textos dos termos e da política estão a definir (PQ-051). Cada link abre o documento completo; o app registra a versão aceita e a data.',
    accept: 'Aceitar e criar conta',
    accepting: 'Criando conta…',
    refuse: 'Não aceito',
    refusedTitle: 'Conta não criada',
    refusedBody: 'Sem aceitar os termos, não dá para usar o app. Você pode entrar de novo quando quiser.',
    backToStart: 'Voltar ao início',
    error: 'Não foi possível criar a conta. Verifique a conexão e tente de novo.',
  },
  profile: {
    title: 'Seu perfil',
    noFamily: 'Sem família',
    createFamily: 'Criar sua família',
    signOut: 'Sair da conta',
    signOutTitle: 'Sair da conta neste dispositivo?',
    signOutBody: 'Você pode entrar de novo com a mesma conta Google quando quiser.',
    deleteAccount: 'Excluir conta',
    deleteTitle: 'Excluir sua conta?',
    deleteItems: ['Sua conta e os dados ligados a ela serão excluídos.', 'Você perde o acesso em todos os dispositivos e no assistente.', 'Não dá para desfazer.'],
    deleteConfirm: 'Excluir minha conta',
    reauthTitle: 'Confirme que é você',
    reauthBody: 'Por segurança, entre de novo com a sua conta Google e repita a exclusão logo em seguida.',
    reauthConfirm: 'Entrar de novo',
    error: 'Não foi possível concluir. Verifique a conexão e tente de novo.',
    cancel: 'Cancelar',
  },
} as const;

const enUS: Catalog<typeof ptBR> = {
  start: { loading: 'Opening your account', error: "Couldn't open your account", retry: 'Try again' },
  terms: {
    brand: 'My Family Pal',
    hello: (name: string) => `Hi, ${name}`,
    title: 'Before you start',
    lead: 'To create your account, read and accept the Terms of Use and the Privacy Policy.',
    terms: 'Terms of Use',
    policy: 'Privacy Policy',
    version: 'Version 1',
    pending: 'The texts of the terms and the policy are still being written (PQ-051). Each link opens the full document; the app records the accepted version and the date.',
    accept: 'Accept and create account',
    accepting: 'Creating account…',
    refuse: "I don't accept",
    refusedTitle: 'Account not created',
    refusedBody: "You can't use the app without accepting the terms. You can sign in again whenever you want.",
    backToStart: 'Back to start',
    error: "Couldn't create the account. Check your connection and try again.",
  },
  profile: {
    title: 'Your profile',
    noFamily: 'No family',
    createFamily: 'Create your family',
    signOut: 'Sign out',
    signOutTitle: 'Sign out on this device?',
    signOutBody: 'You can sign in again with the same Google account whenever you want.',
    deleteAccount: 'Delete account',
    deleteTitle: 'Delete your account?',
    deleteItems: ['Your account and the data linked to it will be deleted.', 'You lose access on every device and in the assistant.', "This can't be undone."],
    deleteConfirm: 'Delete my account',
    reauthTitle: "Confirm it's you",
    reauthBody: 'For security, sign in again with your Google account and repeat the deletion right after.',
    reauthConfirm: 'Sign in again',
    error: "Couldn't finish. Check your connection and try again.",
    cancel: 'Cancel',
  },
};

export const t: Catalog<typeof ptBR> = localized<Catalog<typeof ptBR>>({ 'pt-BR': ptBR, 'en-US': enUS });
