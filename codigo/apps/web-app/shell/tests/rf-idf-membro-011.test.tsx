// @vitest-environment jsdom
// Idioma da conta no web (RF-IDF-MEMBRO-011, ADR-0082): a escolha guardada nas preferências vale sobre o idioma inicial
// e vai para `<html lang>`, que todos os textos leem; sem escolha, fica o idioma inicial (o do sistema).
import { configureMemberPreferences, updateMemberPreferences } from '@mfp/web-navigation';
import { act, cleanup, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { useAccountLanguage } from '../src/navigation/account-language.ts';

beforeEach(() => {
  // A clock that moves one second per change: two changes in the same millisecond would tie, and the newer one wins only
  // when it is strictly newer (ADR-0070).
  let tick = 0;
  const now = () => new Date(Date.UTC(2026, 11, 18, 12, 0, tick++));
  configureMemberPreferences({ load: async () => ({ dismissedNotices: [] }), save: async () => undefined }, { member: 'u-1', storage: null, now });
  document.documentElement.lang = 'pt-BR';
});
afterEach(() => {
  cleanup();
  configureMemberPreferences(null);
});

describe('RF-IDF-MEMBRO-011 Idioma do app escolhido pelo usuário', () => {
  it('[RF-IDF-MEMBRO-011] C01 sem escolha, o app fica no idioma inicial', () => {
    const { result } = renderHook(() => useAccountLanguage('pt-BR'));
    expect(result.current).toBe('pt-BR');
    expect(document.documentElement.lang).toBe('pt-BR');
  });

  it('[RF-IDF-MEMBRO-011] C04 o idioma da conta vale neste aparelho assim que chega, e voltar ao sistema devolve o inicial', () => {
    const { result } = renderHook(() => useAccountLanguage('pt-BR'));
    act(() => updateMemberPreferences({ language: 'en-US' }));
    expect(result.current).toBe('en-US');
    expect(document.documentElement.lang).toBe('en-US');
    act(() => updateMemberPreferences({ language: null }));
    expect(result.current).toBe('pt-BR');
    expect(document.documentElement.lang).toBe('pt-BR');
  });
});
