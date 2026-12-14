// Steps shared by the menu scenarios: a draft for next week made through the fake, as the service would.
import { createFakeMenuGateway, createFakeMenuState, type FakeMenuState } from '../src/adapters/outbound/fake-menu-gateway.ts';
import { NEXT_WEEK } from './harness.tsx';

export async function stateWithDraft(options: { readonly includeLateSnack?: boolean } = {}): Promise<FakeMenuState> {
  const state = createFakeMenuState();
  await createFakeMenuGateway(state).generateMenu('familia-exemplo', NEXT_WEEK, { replaceExisting: false, includeLateSnack: options.includeLateSnack ?? false });
  return state;
}
