// Texts of the sign-up (LandingInicio `lista-de-espera`) and of the email link pages (LandingListaDeEspera).

import type { Locale } from './waitlist.ts';

export interface ResultTexts {
  readonly badge?: string;
  readonly title: string;
  readonly lead: string;
  readonly small?: string;
}

export interface WaitlistTexts {
  readonly formLabel: string;
  readonly againLabel: string;
  readonly label: string;
  readonly placeholder: string;
  readonly submit: string;
  readonly sending: string;
  readonly invalid: string;
  readonly help: string;
  readonly policy: string;
  readonly sentTitle: string;
  /** `{email}` is replaced. */
  readonly sentBody: string;
  readonly errorTitle: string;
  readonly errorBody: string;
  readonly where: string;
  readonly checking: string;
  readonly confirmed: ResultTexts;
  readonly expired: ResultTexts;
  readonly left: ResultTexts;
  readonly launched: ResultTexts;
  readonly retryTitle: string;
  readonly retryBody: string;
  readonly retry: string;
  readonly features: string;
  readonly home: string;
}

export const WAITLIST_TEXTS: Readonly<Record<Locale, WaitlistTexts>> = {
  'en-US': {
    formLabel: 'Waitlist',
    againLabel: 'Join the waitlist again',
    label: 'Your email',
    placeholder: 'you@example.com',
    submit: 'Notify me',
    sending: 'Sending…',
    invalid: 'Enter a valid email',
    help: 'We’ll only use your email to tell you when we launch. You can leave the list anytime. For adults only.',
    policy: 'How we handle the waitlist',
    sentTitle: 'Check your email',
    sentBody: 'We sent a confirmation link to {email}. Your sign-up counts once you open it, within 7 days.',
    errorTitle: 'We couldn’t sign you up right now.',
    errorBody: 'Try again in a few minutes. Your email is still in the field.',
    where: 'Waitlist',
    checking: 'Checking your link…',
    confirmed: {
      badge: 'Email confirmed',
      title: 'Done! We’ll let you know when the app launches.',
      lead: 'We’ll email you, in English, when My Family Pal launches. That’s the only thing we’ll use your address for. Your sign-up doesn’t expire: it stays on the list until you leave.',
      small: 'Changed your mind? Every email from the list has a “Leave the list” link.',
    },
    expired: {
      badge: 'Link expired',
      title: 'This link has expired.',
      lead: 'Confirmation links are valid for 7 days, and the unconfirmed sign-up was discarded. Sign up again to get the launch email.',
    },
    left: {
      title: 'You left the list and your email was deleted.',
      lead: 'You won’t get the launch email. If you open this link again, you’ll see this same message.',
      small: 'Changed your mind? You can sign up on the home page until the app launches.',
    },
    launched: {
      badge: 'Available now',
      title: 'My Family Pal has launched.',
      lead: 'The waitlist is closed and no longer takes sign-ups. Get the app or use it in your browser with your Google account.',
    },
    retryTitle: 'We couldn’t check your link right now.',
    retryBody: 'Try again in a few minutes.',
    retry: 'Try again',
    features: 'See features',
    home: 'Home page',
  },
  'pt-BR': {
    formLabel: 'Lista de espera',
    againLabel: 'Inscrever de novo na lista de espera',
    label: 'Seu e-mail',
    placeholder: 'voce@exemplo.com',
    submit: 'Quero ser avisado',
    sending: 'Enviando…',
    invalid: 'Digite um e-mail válido',
    help: 'Usaremos seu e-mail só para avisar do lançamento. Você pode sair da lista quando quiser. Inscrição para pessoas adultas.',
    policy: 'Como tratamos a lista de espera',
    sentTitle: 'Confira seu e-mail',
    sentBody: 'Enviamos um link de confirmação para {email}. A inscrição vale depois que você abrir o link, em até 7 dias.',
    errorTitle: 'Não foi possível fazer a inscrição agora.',
    errorBody: 'Tente de novo em alguns minutos. O e-mail continua no campo.',
    where: 'Lista de espera',
    checking: 'Verificando o link…',
    confirmed: {
      badge: 'E-mail confirmado',
      title: 'Pronto! Vamos avisar você quando o app for lançado.',
      lead: 'Vamos avisar você por e-mail, em português, quando o My Family Pal for lançado. Seu endereço não será usado para mais nada. A inscrição não vence: fica na lista até você sair.',
      small: 'Mudou de ideia? Todo e-mail da lista tem o link “Sair da lista”.',
    },
    expired: {
      badge: 'Link vencido',
      title: 'Este link venceu.',
      lead: 'O link de confirmação vale por 7 dias e a inscrição não confirmada foi descartada. Inscreva-se de novo para receber o aviso.',
    },
    left: {
      title: 'Você saiu da lista e seu e-mail foi apagado.',
      lead: 'Você não vai receber o aviso de lançamento. Se abrir este link de novo, verá esta mesma mensagem.',
      small: 'Mudou de ideia? A inscrição fica na página inicial enquanto o app não for lançado.',
    },
    launched: {
      badge: 'Já disponível',
      title: 'O My Family Pal já foi lançado.',
      lead: 'A lista de espera foi encerrada e não recebe mais inscrições. Baixe o app ou use no navegador, com a sua conta Google.',
    },
    retryTitle: 'Não foi possível verificar o link agora.',
    retryBody: 'Tente de novo em alguns minutos.',
    retry: 'Tentar de novo',
    features: 'Ver recursos',
    home: 'Ir para o início',
  },
};
