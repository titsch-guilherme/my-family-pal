// "Digitar o código" and "Não encontramos o código" of an ingredient (RF-ALI-RECEITA-013, RN-ALI-ALIMENTO-024): on the
// web the code is typed (ADR-0048, DEC-741). Prototype Receitas, states `digitarCodigoIngrediente` and
// `naoEncontradoIngrediente`; same steps as BarcodeLookup of the foods module.

import { ActionDock, Button, EmptyState, Field, Screen } from '@mfp/ui';
import { useEffect, useRef, useState } from 'react';
import { useRecipesGateway } from '../../../di/recipes-dependencies.tsx';
import { isBarcode, type RecipesContext } from '../../../domain/recipe.ts';
import { commandErrorText } from './error-text.ts';
import { BarcodeIcon } from './icons.tsx';
import { RecipeBar } from './RecipeBar.tsx';
import { t } from './texts.ts';
import { errorCode } from './use-recipes.ts';

export function IngredientBarcode(props: {
  readonly context: RecipesContext;
  readonly onFound: (foodId: string) => void;
  /** "Cadastrar com este código", with the code nobody has. */
  readonly onCreate: (code: string) => void;
  /** "Voltar" and "Buscar pelo nome": back to "Escolha o ingrediente". */
  readonly onSearchByName: () => void;
}) {
  const { context } = props;
  const gateway = useRecipesGateway();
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
    if (invalid) return;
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
      <Screen centered gap={4} topBar={<RecipeBar title={t.addFood.scanTitle} onBack={props.onSearchByName} />}>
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
      topBar={<RecipeBar title={t.addFood.typeCode} onBack={props.onSearchByName} />}
      dock={
        <ActionDock className="mfp-nutri-action-dock">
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
