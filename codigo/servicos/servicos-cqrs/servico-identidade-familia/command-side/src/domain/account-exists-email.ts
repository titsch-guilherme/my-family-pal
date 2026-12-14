// Text of the "you already have an account" e-mail, approved in round r26 of module 01 (DEC-352; section "Textos dos
// e-mails" of the autenticacao-email-senha rules). It says nothing the owner of the mailbox does not already know.

export interface NoticeEmail {
  readonly subject: string;
  readonly text: string;
  readonly html: string;
}

const TEXTS = {
  'pt-BR': {
    subject: 'Você já tem uma conta no My Family Pal',
    paragraphs: [
      'Alguém tentou criar uma conta com este e-mail, mas ele já tem uma.',
      'Para entrar, abra o app e use "Entrar com e-mail" ou, se a conta é do Google, "Continuar com Google".',
      'Esqueceu a senha? Use "Esqueci minha senha" na tela de entrada.',
      'Se não foi você, ignore este e-mail: nada mudou na sua conta.',
    ],
  },
  'en-US': {
    subject: 'You already have a My Family Pal account',
    paragraphs: [
      'Someone tried to create an account with this e-mail, but it already has one.',
      'To sign in, open the app and use "Sign in with e-mail" or, if it is a Google account, "Continue with Google".',
      'Forgot your password? Use "Forgot my password" on the sign-in screen.',
      'If it was not you, ignore this e-mail: nothing changed in your account.',
    ],
  },
} as const;

const escape = (text: string): string => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** pt-BR for any Portuguese locale, en-US otherwise (RN-IDF-SENHA-006). */
export const accountExistsEmail = (locale: string): NoticeEmail => {
  const texts = locale.toLowerCase().startsWith('pt') ? TEXTS['pt-BR'] : TEXTS['en-US'];
  return {
    subject: texts.subject,
    text: texts.paragraphs.join('\n\n'),
    html: texts.paragraphs.map((p) => `<p>${escape(p)}</p>`).join(''),
  };
};
