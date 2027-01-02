// What the public pages promise, read straight from the texts in both languages (round r07). The sentences depend on
// what is on in production, so a change there has to come through here.
import { describe, expect, it } from 'vitest';
import { PAGES, renderPage } from '../src/entry-server.tsx';
import { FEATURES } from '../src/modules/marketing/domain/features.ts';
import { HOME } from '../src/modules/marketing/domain/home.ts';
import { CHROME, FEATURE_ANCHORS } from '../src/modules/marketing/domain/site.ts';

const LOCALES = ['en-US', 'pt-BR'] as const;
const html = (path: string) => renderPage(PAGES.find((page) => page.prerender === path)!);
/** Text of the HTML, with the entities React writes undone. */
const textOf = (markup: string) => markup.replace(/<!-- -->/g, '').replace(/&#x27;/g, '’').replace(/&amp;/g, '&');

describe('approved texts', () => {
  it('[RF-LND-INICIO-004] C01 three steps, in order: sign in, invite by link with kids without an account, plan the week', () => {
    expect(HOME['pt-BR'].steps.items.map(([title]) => title)).toEqual(['Entre com o Google', 'Convide pelo link', 'Planeje a semana']);
    expect(HOME['en-US'].steps.items.map(([title]) => title)).toEqual(['Sign in with Google', 'Invite with a link', 'Plan the week']);
    expect(HOME['pt-BR'].steps.items[1]![1]).toContain('Para as crianças, basta o nome');
  });

  it('[RF-LND-INICIO-004] C02 meals are on in production, so the third step has no "coming soon"', () => {
    const steps = html('/pt-br/').split('id="how-it-works"')[1]!.split('</section>')[0]!;
    expect(steps).toContain('Planeje a semana');
    expect(steps).not.toMatch(/Em breve/);
  });

  it('[RF-LND-INICIO-004] C03 no step asks for a password, an e-mail or a form while the password sign-in is off (DIV-2196)', () => {
    expect(HOME['pt-BR'].steps.items[0]).toEqual(['Entre com o Google', 'Sem formulário de cadastro e sem senha nova. Você cria a família e dá um nome a ela.']);
    expect(HOME['en-US'].steps.items[0]).toEqual(['Sign in with Google', 'No sign-up form and no new password. Create your family and give it a name.']);
    for (const locale of LOCALES) expect(HOME[locale].steps.items.map((step) => step.join(' ')).join(' ')).not.toMatch(/e-?mail/i);
  });

  it('[RF-LND-INICIO-008] C01 calendar with tasks, medication, studies and finances, in both languages', () => {
    expect(HOME['pt-BR'].soon.items.map((item) => item.title)).toEqual(['Calendário, tarefas e lembretes', 'Medicação', 'Plano de estudo', 'Finanças']);
    expect(HOME['en-US'].soon.items.map((item) => item.icon)).toEqual(HOME['pt-BR'].soon.items.map((item) => item.icon));
  });

  it('[RF-LND-INICIO-008] C02 a module is either in "Modules" or in "what comes next", never in both', () => {
    const page = html('/pt-br/');
    const modules = page.split('id="modules"')[1]!.split('</section>')[0]!;
    for (const item of HOME['pt-BR'].soon.items) {
      expect(modules).not.toContain(item.title);
      expect(textOf(page)).toContain(item.title);
    }
  });

  it('[RF-LND-INICIO-008] C02 what already works only in the browser stays in "what comes next" and says so (DIV-2883)', () => {
    expect(HOME['pt-BR'].soon.items[0]).toMatchObject({ title: 'Calendário, tarefas e lembretes' });
    expect(HOME['pt-BR'].soon.items[0]!.body).toContain('Já dá para usar no navegador; nos apps, chega depois.');
    expect(HOME['en-US'].soon.items[0]!.body).toContain('Already in the browser; the apps come later.');
  });

  it('[RF-LND-INICIO-009] C01 the questions cover sign-in, invite, kids, where it works, languages, privacy and deletion', () => {
    for (const locale of LOCALES) {
      expect(HOME[locale].faq.items.map((item) => item.id)).toEqual(['faq-sign-in', 'faq-invite', 'faq-kids', 'faq-where', 'faq-health-data', 'faq-assistant', 'faq-languages', 'faq-delete-account']);
    }
  });

  it('[RF-LND-INICIO-009] C02 no question depends on an open decision: nothing about price or plans', () => {
    for (const locale of LOCALES) expect(JSON.stringify(HOME[locale].faq)).not.toMatch(/preço|gratuit|grátis|assinatura|price|free|subscription|US\$|R\$/i);
  });

  it('[RF-LND-INICIO-009] C03 questions and answers are in the HTML while closed', () => {
    for (const [path, locale] of [['/', 'en-US'], ['/pt-br/', 'pt-BR']] as const) {
      const text = textOf(html(path));
      for (const item of HOME[locale].faq.items) {
        expect(text, item.id).toContain(item.q);
        expect(text, item.id).toContain(item.a);
      }
    }
  });

  it('[RF-LND-INICIO-011] C01 the footer line has the product and the year it is given (DIV-2884)', () => {
    for (const locale of LOCALES) expect(CHROME[locale].footer.legalLine(2031)).toMatch(/^© 2031 My Family Pal\. /);
  });

  it('[RF-LND-INICIO-011] C03 the footer names the two legal pages and the account deletion', () => {
    expect(CHROME['pt-BR'].footer).toMatchObject({ privacy: 'Política de privacidade', terms: 'Termos de uso', deleteAccount: 'Excluir sua conta' });
    expect(CHROME['en-US'].footer).toMatchObject({ privacy: 'Privacy Policy', terms: 'Terms of Use', deleteAccount: 'Delete your account' });
  });

  it('[RF-LND-RECURSOS-001] C01 meals, health, assistant and family, in this order, with the same anchors in both languages', () => {
    expect(FEATURE_ANCHORS).toEqual(['nutrition', 'health-and-fitness', 'assistant', 'family']);
    for (const path of ['/features/', '/pt-br/features/']) {
      const at = FEATURE_ANCHORS.map((anchor) => html(path).indexOf(`id="${anchor}"`));
      expect(at.every((position) => position > 0)).toBe(true);
      expect(at).toEqual([...at].sort((a, b) => a - b));
    }
  });

  it('[RF-LND-RECURSOS-001] C03 the assistant is marked as coming soon until it answers in production (DIV-2882)', () => {
    expect([FEATURE_ANCHORS[2], FEATURES['pt-BR'].assistantSoon, HOME['pt-BR'].assistantSoon]).toEqual(['assistant', 'Em breve', 'Em breve']);
    expect(html('/pt-br/').match(/lp-soonbadge/g)).toHaveLength(2);
    expect(html('/pt-br/features/').match(/lp-soonbadge/g)).toHaveLength(1);
  });

  it('[RF-LND-RECURSOS-002] C01 only the Google sign-in, which is the one on in production (DIV-179)', () => {
    expect(FEATURES['pt-BR'].family.items[0]).toEqual(['Entrada com Google', 'Cada adulto entra com a própria conta Google, sem formulário e sem senha nova.']);
    expect(FEATURES['en-US'].family.items[0]![0]).toBe('Sign in with Google');
  });
});
