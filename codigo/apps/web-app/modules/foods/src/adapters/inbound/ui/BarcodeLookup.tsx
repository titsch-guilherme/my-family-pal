// "Digitar o código" and "Não encontramos o código": the two steps of finding a food by its barcode on the web, where
// the code is typed (ADR-0048, DEC-741). BarcodePage opens them as a screen; the ingredient of a composite food opens
// them inside "Escolha o ingrediente" (RF-ALI-ALIMENTO-022, RN-ALI-ALIMENTO-024). Prototypes AdicionarAlimento
// (`digitarCodigo`, `naoEncontrado`) and Alimentos (`digitarCodigoIngrediente`, `naoEncontradoIngrediente`).

import { ActionDock, Button, EmptyState, Field, Screen } from '@mfp/ui';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { useFoodsGateway } from '../../../di/foods-dependencies.tsx';
import { isBarcode, type FoodsContext } from '../../../domain/food.ts';
import { commandErrorText } from './error-text.ts';
import { BarcodeIcon } from './icons.tsx';
import { t } from './texts.ts';
import { errorCode } from './use-foods.ts';

export function BarcodeLookup(props: {
  readonly context: FoodsContext | null | undefined;
  /** The bar of each step; `retry` goes from "Não encontramos o código" back to typing it. */
  readonly topBar: (title: string, retry?: () => void) => ReactNode;
  readonly onFound: (foodId: string) => void;
  /** "Cadastrar com este código", with the code nobody has. */
  readonly onCreate: (code: string) => void;
  readonly onSearchByName: () => void;
}) {
  const { context, topBar } = props;
  const gateway = useFoodsGateway();
  const [code, setCode] = useState('');
  const [tried, setTried] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | undefined>();
  const [notFound, setNotFound] = useState<{ readonly code: string; readonly canCreate: boolean } | null>(null);
  // Who leaves while the code is being looked up is not pulled back by the late answer.
  const open = useRef(true);
  useEffect(() => {
    open.current = true;
    return () => {
      open.current = false;
    };
  }, []);
  const trimmed = code.trim();
  const invalid = !isBarcode(trimmed);

  const search = async () => {
    setTried(true);
    if (invalid || !context) return;
    setBusy(true);
    setError(undefined);
    try {
      const found = await gateway.lookupFoodByBarcode(context.familyId, trimmed);
      if (!open.current) return;
      if (found.foodId) props.onFound(found.foodId);
      else setNotFound({ code: trimmed, canCreate: found.canCreate && context.canEdit });
    } catch (e) {
      setError(commandErrorText(errorCode(e) ?? 'network'));
    } finally {
      setBusy(false);
    }
  };

  if (notFound) {
    return (
      <Screen centered gap={4} topBar={topBar(t.addFood.scanTitle, () => setNotFound(null))}>
        <EmptyState
          tone="alimentacao"
          illustration={<BarcodeIcon />}
          title={t.addFood.codeNotFound(notFound.code)}
          body={notFound.canCreate ? t.addFood.codeNotFoundBody : t.foods.errorAdultRequired}
          actions={
            <>
              {notFound.canCreate ? <Button onClick={() => props.onCreate(notFound.code)}>{t.addFood.createWithCode}</Button> : null}
              <Button variant="outline" onClick={props.onSearchByName}>
                {t.addFood.searchByName}
              </Button>
            </>
          }
        />
      </Screen>
    );
  }

  return (
    <Screen
      centered
      gap={4}
      topBar={topBar(t.addFood.typeCode)}
      dock={
        <ActionDock className="mfp-nutri-action-dock" role="group" aria-label={t.common.mainAction}>
          <Button size="lg" busy={busy} onClick={() => void search()}>
            {t.addFood.search}
          </Button>
        </ActionDock>
      }
    >
      <form
        className="mfp-nutri-stack"
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          void search();
        }}
      >
        <Field
          label={t.addFood.barcode}
          inputMode="numeric"
          autoComplete="off"
          value={code}
          help={t.addFood.codeHint}
          error={tried && invalid ? t.foods.errorBarcode : error}
          onChange={(e) => {
            setCode(e.target.value);
            setError(undefined);
          }}
        />
      </form>
    </Screen>
  );
}
