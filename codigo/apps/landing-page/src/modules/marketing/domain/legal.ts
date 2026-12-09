// Privacy Policy and Terms of Use (RF-LND-LEGAL-001..003). The legal wording belongs to the product owner
// (RN-LND-LEGAL-001, PQ-179/PQ-205): this is the approved PLACEHOLDER text from the LandingPrivacidade prototype,
// flagged as a draft until approved (RN-LND-LEGAL-002). Version and effective date are the same the app records
// when a person accepts (RN-LND-LEGAL-004); both languages carry the same version (RN-LND-LEGAL-003).

import type { Localized } from './locale.ts';

export type LegalDocId = 'privacy' | 'terms';

export interface LegalVersion {
  readonly version: string;
  /** ISO date (YYYY-MM-DD) from which this version applies. */
  readonly effective: string;
  /** Not approved yet: the page says so (RN-LND-LEGAL-002). */
  readonly draft: boolean;
}

/** Single source of the published versions. Bump together with the acceptance version in the app (RN-IDF-AUTH-011). */
export const LEGAL_VERSIONS: Readonly<Record<LegalDocId, LegalVersion>> = {
  privacy: { version: '0.1', effective: '2026-12-08', draft: true },
  terms: { version: '0.1', effective: '2026-12-08', draft: true },
};

export interface LegalSection {
  /** Stable anchor, English and identical in both languages (RN-LND-LEGAL-007). */
  readonly id: string;
  readonly title: string;
  readonly paragraphs: readonly string[];
  readonly list?: readonly string[];
  /** "How to delete your account" link at the end of the section. */
  readonly deleteLink?: string;
}

export interface LegalDocument {
  readonly title: string;
  readonly lead: string;
  readonly sections: readonly LegalSection[];
  /** What changed from the previous version (RF-LND-LEGAL-003); empty while there is no previous version. */
  readonly changes: readonly string[];
}

export interface LegalChrome {
  readonly toc: string;
  /** `{version}` and `{date}` are replaced. */
  readonly meta: string;
  readonly draftMeta: string;
  readonly draftTitle: string;
  readonly draftBody: string;
  readonly changesTitle: string;
}

export const LEGAL_CHROME: Localized<LegalChrome> = {
  'en-US': {
    toc: 'On this page',
    meta: 'Version {version}. Effective {date}.',
    draftMeta: 'Version {version} (draft). Effective {date}.',
    draftTitle: 'Placeholder text',
    draftBody: 'This page shows the layout. The legal text is still being written and will be reviewed before launch.',
    changesTitle: 'What changed in this version',
  },
  'pt-BR': {
    toc: 'Nesta página',
    meta: 'Versão {version}. Vigente desde {date}.',
    draftMeta: 'Versão {version} (provisória). Vigente desde {date}.',
    draftTitle: 'Texto provisório',
    draftBody: 'Esta página mostra a forma. O texto jurídico ainda está sendo escrito e será revisado antes do lançamento.',
    changesTitle: 'O que mudou nesta versão',
  },
};

export const PRIVACY: Localized<LegalDocument> = {
  'en-US': {
    title: 'Privacy Policy',
    lead: 'This policy explains what My Family Pal collects, why, who can see it inside your family, and how to change your mind.',
    changes: [],
    sections: [
      { id: 'who-we-are', title: 'Who we are', paragraphs: ['My Family Pal is an app that helps families plan meals, track health and fitness, and get things done with an assistant. It is available on Android, iPhone and at my-family-pal.com/app.'] },
      {
        id: 'data-we-collect',
        title: 'What we collect',
        paragraphs: ['We collect only what the app needs to work for your family:'],
        list: [
          'Your Google account name, email address and profile photo, used to sign you in.',
          'What your family records: recipes, menus, goals, workouts, weight and measurements.',
          'Messages you send to the assistant and the actions it takes for you.',
          'Technical data such as device type and errors, to keep the app running.',
        ],
      },
      { id: 'how-we-use-data', title: 'How we use it', paragraphs: ['We use your data to provide the app to your family: to build the menu, show progress, and let the assistant act on your requests. We do not sell your data and we do not show ads based on it.'] },
      { id: 'dependents', title: 'Dependents’ data', paragraphs: ['A dependent’s profile, such as a child’s, is created and managed by the family’s administrators. A dependent does not need a Google account. Administrators are responsible for the information they enter about a dependent and can edit or delete it at any time.'] },
      { id: 'health-data', title: 'Health data', paragraphs: ['Goals, weight, measurements and workouts are sensitive. They are visible only inside your family: adults can see and edit each other’s information, and children’s data is managed by administrators. My Family Pal does not give medical or nutrition advice.'] },
      { id: 'sharing', title: 'Who we share with', paragraphs: ['We use service providers to run the app, such as cloud hosting, sign-in with Google and the language model behind the assistant. They process data only on our behalf. The final list of providers will be published here.'] },
      { id: 'cookies', title: 'Cookies and analytics', paragraphs: ['The website uses necessary cookies to work and to remember your choice. Google Analytics is only turned on if you accept it in the cookie notice. You can change your choice at any time under Cookie preferences at the bottom of every page.'] },
      { id: 'waitlist', title: 'Waitlist', paragraphs: ['If you join the waitlist, we keep only your email and the language of the page, to send a single email when the app launches. Your sign-up counts only after you confirm it from the link we send (valid for 7 days). Every email has a “Leave the list” link that deletes your address right away, without signing in. Your sign-up doesn’t expire: it stays on the list until you leave. The list is for adults. How and when we announce the launch will be set out here before launch.'] },
      { id: 'your-rights', title: 'Your rights and choices', paragraphs: ['You can see and correct your information in the app, download it, and delete your account. Depending on where you live, you may have other rights under local law.'] },
      { id: 'account-deletion', title: 'Account deletion and retention', paragraphs: ['When you delete your account, your account and your data inside the family are deleted. Some records may be kept for the time the law requires.'], deleteLink: 'How to delete your account' },
      { id: 'contact', title: 'Contact and changes', paragraphs: ['Questions about privacy or your data: support@my-family-pal.com. If we change this policy in a way that matters, we will tell you in the app before the change takes effect.'] },
    ],
  },
  'pt-BR': {
    title: 'Política de privacidade',
    lead: 'Esta política explica o que o My Family Pal coleta, para quê, quem vê cada dado dentro da família e como mudar suas escolhas.',
    changes: [],
    sections: [
      { id: 'who-we-are', title: 'Quem somos', paragraphs: ['O My Family Pal é um app que ajuda a família a planejar a alimentação, acompanhar saúde e exercícios e resolver as coisas com um assistente. Está disponível para Android, iPhone e em my-family-pal.com/app.'] },
      {
        id: 'data-we-collect',
        title: 'Que dados coletamos',
        paragraphs: ['Coletamos só o que o app precisa para funcionar para a sua família:'],
        list: [
          'Nome, e-mail e foto da sua conta Google, para você entrar.',
          'O que a família registra: receitas, cardápios, metas, treinos, peso e medidas.',
          'As mensagens que você manda ao assistente e as ações que ele faz por você.',
          'Dados técnicos, como tipo de aparelho e erros, para manter o app funcionando.',
        ],
      },
      { id: 'how-we-use-data', title: 'Como usamos os dados', paragraphs: ['Usamos seus dados para oferecer o app à sua família: montar o cardápio, mostrar o progresso e deixar o assistente agir quando você pede. Não vendemos seus dados e não mostramos anúncios com base neles.'] },
      { id: 'dependents', title: 'Dados de dependentes', paragraphs: ['O perfil de um dependente, como uma criança, é criado e cuidado pelos administradores da família. O dependente não precisa de conta Google. Os administradores respondem pelas informações que registram sobre ele e podem editá-las ou apagá-las a qualquer momento.'] },
      { id: 'health-data', title: 'Dados de saúde', paragraphs: ['Metas, peso, medidas e treinos são dados sensíveis. Eles ficam visíveis só dentro da família: os adultos veem e editam as informações uns dos outros, e os dados das crianças ficam com os administradores. O My Family Pal não faz orientação médica nem nutricional.'] },
      { id: 'sharing', title: 'Com quem compartilhamos', paragraphs: ['Usamos fornecedores para operar o app, como hospedagem em nuvem, login com Google e o modelo de linguagem do assistente. Eles tratam os dados só em nosso nome. A lista final de fornecedores será publicada aqui.'] },
      { id: 'cookies', title: 'Cookies e análise de uso', paragraphs: ['O site usa cookies necessários para funcionar e guardar a sua escolha. O Google Analytics só é ativado se você aceitar no aviso de cookies. Você muda a escolha quando quiser em Preferências de cookies, no rodapé de todas as páginas.'] },
      { id: 'waitlist', title: 'Lista de espera', paragraphs: ['Se você entrar na lista de espera, guardamos só o seu e-mail e o idioma da página, para enviar um único e-mail quando o app for lançado. A inscrição só vale depois que você confirma pelo link que enviamos (válido por 7 dias). Todo e-mail tem o link “Sair da lista”, que apaga o seu endereço na hora, sem login. A inscrição não vence: fica na lista até você sair. A lista é para pessoas adultas. Como e quando avisaremos do lançamento será descrito aqui antes do lançamento.'] },
      { id: 'your-rights', title: 'Seus direitos e escolhas', paragraphs: ['Você pode ver e corrigir suas informações no app, baixar uma cópia e excluir a conta. Conforme o lugar onde você mora, a lei local pode garantir outros direitos.'] },
      { id: 'account-deletion', title: 'Exclusão da conta e retenção', paragraphs: ['Quando você exclui a conta, a conta e os seus dados dentro da família são excluídos. Alguns registros podem ser mantidos pelo prazo que a lei exigir.'], deleteLink: 'Como excluir a conta' },
      { id: 'contact', title: 'Contato e mudanças nesta política', paragraphs: ['Dúvidas sobre privacidade ou sobre seus dados: support@my-family-pal.com. Se mudarmos esta política de um jeito que importe, avisaremos no app antes de a mudança valer.'] },
    ],
  },
};

export const TERMS: Localized<LegalDocument> = {
  'en-US': {
    title: 'Terms of Use',
    lead: 'These terms describe how you can use My Family Pal and what you can expect from us.',
    changes: [],
    sections: [
      { id: 'acceptance', title: 'Accepting these terms', paragraphs: ['By signing in, you accept these terms and the Privacy Policy. If you don’t agree, don’t use the app.'] },
      { id: 'your-account', title: 'Your account and your family', paragraphs: ['You sign in with a Google account. Each account belongs to one family at a time. Administrators invite and manage members and are responsible for the children’s profiles they create.'] },
      { id: 'assistant', title: 'Using the assistant', paragraphs: ['The assistant acts with your permissions and asks you to confirm before changing family data. Check its suggestions before relying on them.'] },
      { id: 'what-the-app-is-not', title: 'What the app is not', paragraphs: ['My Family Pal organizes and tracks. It does not diagnose, prescribe diets or medication, or replace health professionals.'] },
      { id: 'your-content', title: 'Your content', paragraphs: ['Recipes, menus and records belong to your family. You give us permission to store and process them only to provide the app.'] },
      { id: 'ending-use', title: 'Ending your use', paragraphs: ['You can delete your account at any time. We may suspend accounts that break these terms, and we will tell you why.'], deleteLink: 'How to delete your account' },
      { id: 'contact', title: 'Contact', paragraphs: ['Questions about these terms: support@my-family-pal.com.'] },
    ],
  },
  'pt-BR': {
    title: 'Termos de uso',
    lead: 'Estes termos descrevem como você pode usar o My Family Pal e o que esperar de nós.',
    changes: [],
    sections: [
      { id: 'acceptance', title: 'Aceite destes termos', paragraphs: ['Ao entrar, você aceita estes termos e a Política de privacidade. Se não concordar, não use o app.'] },
      { id: 'your-account', title: 'Sua conta e sua família', paragraphs: ['Você entra com uma conta Google. Cada conta participa de uma família por vez. Os administradores convidam e gerenciam os membros e respondem pelos perfis de crianças que criam.'] },
      { id: 'assistant', title: 'Uso do assistente', paragraphs: ['O assistente age com as suas permissões e pede confirmação antes de mudar os dados da família. Confira as sugestões dele antes de confiar nelas.'] },
      { id: 'what-the-app-is-not', title: 'O que o app não é', paragraphs: ['O My Family Pal organiza e acompanha. Não diagnostica, não prescreve dieta nem remédio e não substitui profissionais de saúde.'] },
      { id: 'your-content', title: 'Seu conteúdo', paragraphs: ['Receitas, cardápios e registros são da sua família. Você nos autoriza a guardá-los e tratá-los só para oferecer o app.'] },
      { id: 'ending-use', title: 'Encerramento', paragraphs: ['Você pode excluir a conta quando quiser. Podemos suspender contas que descumpram estes termos, e diremos o motivo.'], deleteLink: 'Como excluir a conta' },
      { id: 'contact', title: 'Contato', paragraphs: ['Dúvidas sobre estes termos: support@my-family-pal.com.'] },
    ],
  },
};

/** "Version 0.1 (draft). Effective December 8, 2026." in the page language (RF-LND-LEGAL-003, RF-LND-IDIOMA-006). */
export function legalMetaLine(template: string, version: string, formattedDate: string): string {
  return template.replace('{version}', version).replace('{date}', formattedDate);
}
