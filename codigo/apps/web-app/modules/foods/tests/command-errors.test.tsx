// @vitest-environment jsdom
// Each command error the service can answer gets a message the person can act on (code review of PR 67, B6):
// "check your connection" only when the request did not reach the service.
import { cleanup, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { click, formReady, renderFoods, type } from './harness.tsx';
import { commandErrorText } from '../src/adapters/inbound/ui/error-text.ts';
import { FoodsError } from '../src/domain/foods-gateway.ts';

afterEach(cleanup);

const addMeasureFailing = async (code: string) => {
  await renderFoods('/foods/alimento-pao-de-queijo-da-vo/measures', {
    gateway: { addFoodMeasure: () => Promise.reject(new FoodsError(code)) },
  });
  await formReady();
  type('Equivale a', '40');
  await click('Adicionar medida');
  return (await screen.findByRole('alert')).textContent;
};

describe('mensagens de erro dos comandos', () => {
  it('a 21ª medida explica o limite, não a conexão', async () => {
    expect(await addMeasureFailing('too-many-measures')).toBe('Este alimento já tem 20 medidas, o máximo permitido.');
  });

  it('código desconhecido mostra a falha genérica; sem resposta do serviço mostra a conexão', async () => {
    expect(await addMeasureFailing('something-new')).toBe('Não foi possível concluir. Tente de novo.');
    cleanup();
    expect(await addMeasureFailing('network')).toBe('Não foi possível concluir. Verifique a conexão e tente de novo.');
  });

  it('cada código de erro dos comandos de alimentos tem texto próprio', () => {
    const generic = commandErrorText('something-new');
    for (const code of ['adult-required', 'macros-over-100', 'too-many-measures', 'measure-exists', 'base-food-inactive', 'food-not-found', 'concurrent-update', 'barcode-in-family', 'already-in-family', 'network']) {
      expect(commandErrorText(code), code).not.toBe(generic);
    }
  });
});
