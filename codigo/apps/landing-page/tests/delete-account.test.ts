// What the account deletion page says, without rendering it (RF-LND-LEGAL-004). The text follows RN-IDF-AUTH-010
// (RN-LND-LEGAL-008), so each sentence people act on is pinned here, in both languages.
import { describe, expect, it } from 'vitest';
import { DELETE_ACCOUNT } from '../src/modules/marketing/domain/delete-account.ts';

const pt = DELETE_ACCOUNT['pt-BR'];
const en = DELETE_ACCOUNT['en-US'];
const text = (item: readonly [string, string]) => item.join(' ');

describe('RF-LND-LEGAL-004 deletion content', () => {
  it('[RF-LND-LEGAL-004] C01 the steps confirm with Google or with the current password', () => {
    expect(pt.steps.items.map(text)).toEqual([
      'Abra o My Family Pal e toque na sua foto para ir ao seu Perfil.',
      'Toque em Excluir conta no fim da tela.',
      'Leia o que será excluído e confirme que é você: entre de novo com o Google ou, se você entra com e-mail e senha, digite a sua senha atual. Você sai da conta na hora.',
    ]);
    expect(text(en.steps.items[2]!)).toBe('Read what will be deleted and confirm it’s you: sign in with Google again or, if you use an email and password, enter your current password. You’ll be signed out right away.');
    expect(pt.lastAdult.body).toContain('exclui a família inteira');
    expect(pt.deadline).toContain('Política de privacidade');
    // What is deleted does not depend on how the person signs in.
    expect(pt.deleted.items[0]).toBe('Sua conta e o seu acesso');
    expect(en.deleted.items[0]).toBe('Your account and your sign-in');
  });

  it('[RF-LND-LEGAL-004] C03 the content has nothing to fill in or submit', () => {
    for (const content of [pt, en]) {
      expect(Object.keys(content).sort()).toEqual(['deadline', 'deleted', 'dependents', 'help', 'kept', 'lastAdult', 'lead', 'policyLink', 'steps', 'title']);
      expect(Object.keys(content.help).sort()).toEqual(['body', 'subject', 'title']);
    }
  });

  it('[RF-LND-LEGAL-004] C04 an administrator removes the profile of a dependent, with or without an account', () => {
    expect(pt.dependents.body).toContain('removido por um administrador na tela Família');
    expect(pt.dependents.body).toContain('não exclui a própria conta: um administrador remove o perfil');
    expect(en.dependents.body).toContain('removed by an administrator on the Family screen');
  });

  it('[RF-LND-LEGAL-004] C05 whoever lost access writes from the address of the account, whatever the sign-in', () => {
    expect(pt.help.body).toBe('Escreva para nós a partir do e-mail da sua conta do My Family Pal e peça a exclusão. Confirmamos por e-mail quando terminar.');
    expect(en.help.body).toContain('from the address of your My Family Pal account');
    for (const content of [pt, en]) expect(content.help.body).not.toContain('Google');
  });
});
