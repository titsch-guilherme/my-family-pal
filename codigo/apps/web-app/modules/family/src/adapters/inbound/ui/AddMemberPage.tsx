// Add member (RF-IDF-CONVITE-001/-015, RF-IDF-MEMBRO-001): name + "É dependente". Adult: creates the
// invite and opens "Copiar link" (the web-app has no system share sheet). Dependent: adds the profile and opens it.
// A member without the admin role sees "Adicionar dependente": only the name, no checkbox (Convite `membro`, DIV-015).

import { ActionDock, Banner, BannerIcon, Button, Checkbox, Field, Screen, useSnackbar } from '@mfp/ui';
import { legalHref, routes, uiLocale } from '@mfp/web-navigation';
import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router';
import { useFamilyUseCases } from '../../../di/family-dependencies.tsx';
import { NAME_MAX_LENGTH, isValidName, normalizeName, viewerOf, type InviteLink, type Viewer } from '../../../domain/family.ts';
import { forgetAddMemberDraft, keepAddMemberDraft, loadAddMemberDraft, type AddMemberDraft } from './add-member-draft.ts';
import { DetailBar } from './DetailBar.tsx';
import { ShareInviteDialog } from './dialogs.tsx';
import { ShareIcon } from './icons.tsx';
import { problemCode, useAction, useMyContext, writeNewMember } from './state.ts';
import { t } from './texts.ts';

export function AddMemberPage() {
  const context = useMyContext();
  const viewer = context.data ? viewerOf(context.data) : null;
  if (context.data && !viewer?.isGuardian) return <Navigate to={routes.family.root()} replace />;
  return viewer ? <AddMemberForm viewer={viewer} /> : null;
}

function AddMemberForm({ viewer }: { readonly viewer: Viewer }) {
  const useCases = useFamilyUseCases();
  const navigate = useNavigate();
  const snackbar = useSnackbar();
  const [draft, setDraft] = useState(() => loadAddMemberDraft(viewer.memberId));
  const { name, dependent: checked } = draft;
  const change = (part: Partial<AddMemberDraft>) => {
    const next = { ...draft, ...part };
    setDraft(next);
    keepAddMemberDraft(viewer.memberId, next);
  };
  const [invite, setInvite] = useState<InviteLink | null>(null);
  // RF-APP-DADOS-006: the list of Família shows the new member on the way back (RN-APP-DADOS-008).
  const inviteAdult = useAction(useCases.inviteAdult, undefined, {
    saved: (client, invite, familyId: string, invitedName: string) =>
      writeNewMember(client, familyId, { memberId: invite.memberId, displayName: normalizeName(invitedName), kind: 'adult', role: 'member', status: 'pending', hasLinkedAccount: false, isGuardianOf: false }),
  });
  const addDependent = useAction(useCases.addDependent, undefined, {
    saved: (client, created, familyId: string, dependentName: string) =>
      writeNewMember(client, familyId, { memberId: created.memberId, displayName: normalizeName(dependentName), kind: 'dependent', role: null, status: 'active', hasLinkedAccount: false, isGuardianOf: true }),
  });
  const onlyDependent = !viewer.isAdmin;
  const dependent = onlyDependent || checked;

  const busy = inviteAdult.busy || addDependent.busy;
  const error = inviteAdult.error ?? addDependent.error;
  const submit = async () => {
    if (dependent) {
      const result = await addDependent.run(viewer.familyId, name);
      if (result.ok) {
        forgetAddMemberDraft();
        snackbar({ text: t.add.dependentCreated(normalizeName(name)) });
        navigate(routes.family.member(result.value.memberId), { replace: true });
      }
      return;
    }
    const result = await inviteAdult.run(viewer.familyId, name);
    if (result.ok) {
      forgetAddMemberDraft();
      setInvite(result.value);
    }
  };

  return (
    <Screen
      form
      gap={5}
      topBar={<DetailBar title={onlyDependent ? t.add.dependentTitle : t.add.title} />}
      bodyAs="form"
      bodyProps={{
        id: 'add-member-form',
        onSubmit: (event) => {
          event.preventDefault();
          if (isValidName(name) && !busy) void submit();
        },
      }}
      dock={
        <ActionDock role="group" aria-label={t.common.mainAction}>
          <Button type="submit" form="add-member-form" size="lg" disabled={!isValidName(name) || busy} busy={busy} icon={!dependent && !busy ? <ShareIcon /> : undefined}>
            {busy ? t.add.submitting : dependent ? t.add.submitDependent : t.add.submitAdult}
          </Button>
        </ActionDock>
      }
      overlays={
      <ShareInviteDialog
        open={!!invite}
        name={normalizeName(name)}
        url={invite?.url ?? null}
        validityDays={invite?.validityDays ?? 7}
        onClose={() => {
          snackbar({ text: t.family.afterShare(normalizeName(name)) });
          navigate(routes.family.root(), { replace: true });
        }}
      />
      }
    >
        {error ? (
          <Banner tone="danger" role="alert">
            {problemCode(error) === 'invalid-name' ? t.common.nameInvalid : dependent ? t.add.errorDependent : t.add.errorAdult}
          </Banner>
        ) : null}
        <Field
          label={t.common.nameLabel}
          placeholder={t.add.placeholder}
          value={name}
          maxLength={NAME_MAX_LENGTH}
          autoComplete="off"
          onChange={(event) => change({ name: event.target.value })}
          help={t.common.nameHelpRequired}
          enterKeyHint="done"
          data-autofocus
        />
        {onlyDependent ? (
          <p className="mfp-text-body-sm mfp-text-secondary" style={{ margin: 0 }}>
            {t.add.adultsByAdmin}
          </p>
        ) : (
          <Checkbox card label={t.add.dependent} description={t.add.dependentHelp} checked={dependent} onChange={(event) => change({ dependent: event.target.checked })} />
        )}
        <Banner
          tone="info"
          title={dependent ? t.add.dependentNoteTitle : t.add.adultNoteTitle}
          // Convite: shield for the dependent profile, share arrow for the adult invite.
          icon={<BannerIcon circle={false} path={dependent ? 'M12 3l7 3v5c0 4.5-3 8.5-7 10-4-1.5-7-5.5-7-10V6z' : 'M12 15V3M8 7l4-4 4 4M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7'} />}
        >
          {dependent ? t.add.dependentNoteBody : t.add.adultNoteBody}
        </Banner>
        {dependent ? (
          <Banner tone="warning" role="region" title={t.add.dependentWarningTitle} icon={<BannerIcon circle={false} path="M12 3 2 21h20zM12 10v5M12 18v.5" />}>
            {t.add.dependentWarningBody}{' '}
            <a className="mfp-link" href={legalHref('privacy', uiLocale(), 'dependents')} target="_blank" rel="noreferrer">
              {t.add.privacyPolicy}
            </a>
            .
          </Banner>
        ) : null}
    </Screen>
  );
}
