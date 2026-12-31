import { describe, expect, it } from 'vitest';
import { PEOPLE, customExercise, exerciseVideo, makeHarness, session, sessionExercise, sets, workout, type Harness } from './helpers.ts';

interface Item { exerciseId: string; name: string; synonyms: string[]; origin: string; primaryMuscles: string[]; equipment: string; logType: string; lastUsedAt: string | null }
const search = (h: Harness, params: Record<string, string | number>, headers: Record<string, string> = {}) =>
  h.ok<{ items: Item[] }>(PEOPLE.guilherme, 'SearchExercises', params, headers).then((r) => r.items);

describe('RF-SAU-EXERCICIO-001 Buscar exercícios', () => {
  it('[RF-SAU-EXERCICIO-001] C01 Buscar por nome', async () => {
    const h = await makeHarness();
    await h.save(customExercise('X-REMADA', 'Remada com elástico', { primaryMuscles: ['back'], equipment: 'band' }));
    const items = await search(h, { text: 'REMADA' });
    // The catalog generated from the free-exercise-db (ADR-0074) has more rows than these; the curated ones are there.
    expect(items.map((i) => i.exerciseId)).toEqual(expect.arrayContaining(['X-REMADA', 'barbell-bent-over-row', 'one-arm-dumbbell-row', 'seated-cable-row']));
    // Nome ou sinônimo contém o texto (ex.: "remada alta sumô" é sinônimo da puxada alta sumô), como nos apps.
    expect(items.every((i) => [i.name, ...i.synonyms].some((text) => /remada/i.test(text)))).toBe(true);
    expect(items.find((i) => i.exerciseId === 'X-REMADA')?.origin).toBe('family');
    // Sinônimo e acento: "serrote" acha a remada unilateral; "flexao" acha "Flexão de braços".
    // The catalog has variants of it too ("serrote no smith", FB-EXR-04); the curated one comes first (RN-SAU-EXERCICIO-004).
    const serrote = await search(h, { text: 'serrote' });
    expect(serrote[0]?.exerciseId).toBe('one-arm-dumbbell-row');
    expect(serrote.every((i) => i.synonyms.some((text) => /serrote/i.test(text)))).toBe(true);
    expect((await search(h, { text: 'flexao' })).map((i) => i.exerciseId)).toContain('push-up');
  });

  it('[RF-SAU-EXERCICIO-001] C02 Filtrar por grupo muscular e equipamento', async () => {
    const h = await makeHarness();
    // O pullover usa um par de halteres (catálogo de exercícios, 2026-12-12); a remada unilateral, um halter só.
    const single = await search(h, { muscle: 'back', equipment: 'dumbbell_single' });
    expect(single.map((i) => i.exerciseId)).toContain('one-arm-dumbbell-row');
    expect(single.map((i) => i.exerciseId)).not.toContain('dumbbell-pullover');
    expect((await search(h, { muscle: 'back', equipment: 'dumbbell_pair' })).map((i) => i.exerciseId)).toContain('dumbbell-pullover');
    // Grupo secundário também conta: costas é secundário do face pull.
    expect((await search(h, { muscle: 'back', equipment: 'cable' })).map((i) => i.exerciseId)).toContain('face-pull');
  });

  it('[RF-SAU-EXERCICIO-001] the essential exercises alone bring every muscle in one page (DEC-2537)', async () => {
    const h = await makeHarness();
    await h.save(customExercise('X-REMADA', 'Remada com elástico', { primaryMuscles: ['back'], equipment: 'band' }));
    const { items, nextToken } = await h.ok<{ items: (Item & { curated: boolean })[]; nextToken: string | null }>(PEOPLE.guilherme, 'SearchExercises', { curated: 'true' });
    expect(nextToken).toBeNull();
    expect(items.every((i) => i.curated && i.origin === 'base')).toBe(true);
    expect(items.map((i) => i.exerciseId)).toEqual(expect.arrayContaining(['barbell-bench-press', 'lat-pulldown', 'back-squat', 'romanian-deadlift', 'overhead-press']));
    for (const muscle of ['chest', 'back', 'shoulders', 'biceps', 'triceps', 'abs', 'lower_back', 'glutes', 'quadriceps', 'hamstrings', 'calves', 'cardio']) expect(items.some((i) => i.primaryMuscles.includes(muscle)), muscle).toBe(true);
    // Together with another filter, and off when it is false.
    expect((await search(h, { curated: 'true', muscle: 'chest', equipment: 'barbell' })).map((i) => i.exerciseId)).toContain('barbell-bench-press');
    expect((await search(h, { curated: 'false', text: 'remada' })).map((i) => i.exerciseId)).toContain('X-REMADA');
  });

  it('[RF-SAU-EXERCICIO-001] C03 Busca no idioma do app', async () => {
    const h = await makeHarness();
    const english = await search(h, { text: 'row' }, { 'accept-language': 'en-US,en;q=0.9' });
    expect(english.map((i) => i.name)).toContain('Barbell bent-over row');
    expect(english.map((i) => i.exerciseId)).toContain('barbell-bent-over-row');
    const explicit = await search(h, { text: 'remada', locale: 'pt-BR' }, { 'accept-language': 'en-US' });
    expect(explicit.map((i) => i.name)).toContain('Remada curvada com barra');
  });

  it('[RF-SAU-EXERCICIO-001] C04 Nada encontrado', async () => {
    const h = await makeHarness();
    expect(await search(h, { text: 'subida no caixote' })).toEqual([]);
  });

  it('[RF-SAU-EXERCICIO-001] C05 Escolher vários para o treino', async () => {
    const h = await makeHarness();
    await h.save(session('S1', 'guilherme', '2026-12-05T10:00:00.000Z', [sessionExercise('lat-pulldown', sets('2026-12-05T10:00:00.000Z', [50, 10]))]));
    // A seleção múltipla é do cliente; a busca devolve o tipo de registro de cada um (para as 3 séries) e ordena:
    // por relevância (ADR-0076), com os já usados pelo membro e o nome igual ao texto acima.
    const items = await search(h, { text: 'puxada', memberId: 'guilherme' });
    expect(items[0]).toMatchObject({ exerciseId: 'lat-pulldown', lastUsedAt: '2026-12-05T10:00:00.000Z', logType: 'weight_reps' });
    const exact = await search(h, { text: 'barra fixa', memberId: 'guilherme' });
    expect(exact[0]?.exerciseId).toBe('pull-up');
  });

  it('[RF-SAU-EXERCICIO-001] C05 Escolher vários para o treino: o usado por último vem antes, mesmo com outro fuso', async () => {
    const h = await makeHarness();
    // 22:00 in Sao Paulo is 01:00 of the next day in UTC: after the one of 23:00Z.
    const [first, last] = ['2026-12-05T23:00:00Z', '2026-12-05T22:00:00-03:00'] as const;
    await h.save(session('S-FIRST', 'guilherme', first, [sessionExercise('lat-pulldown', sets(first, [50, 10]))]), session('S-LAST', 'guilherme', last, [sessionExercise('push-up', sets(last, [10, 10]))]));
    const items = await search(h, { memberId: 'guilherme' });
    expect(items.slice(0, 2).map((i) => i.exerciseId)).toEqual(['push-up', 'lat-pulldown']);
  });
});

describe('RF-SAU-EXERCICIO-001 Erro de digitação', () => {
  it('[RF-SAU-EXERCICIO-001] C06 Buscar com erro de digitação', async () => {
    const h = await makeHarness();
    expect((await search(h, { text: 'agachameto' })).slice(0, 3).map((i) => i.exerciseId)).toContain('back-squat');
  });
});

describe('RF-SAU-TREINO-014 Sugestões de troca', () => {
  it('[RF-SAU-TREINO-014] C01 Sugestões de troca', async () => {
    const h = await makeHarness();
    const swaps = async (params: Record<string, string>) => (await search(h, params)).map((i) => i.exerciseId);
    expect((await swaps({ similarTo: 'barbell-bench-press' })).slice(0, 3)).toEqual(['push-up', 'incline-dumbbell-press', 'dumbbell-fly']);
    expect((await swaps({ similarTo: 'pull-up' })).slice(0, 3)).toEqual(['lat-pulldown', 'seated-cable-row', 'barbell-bent-over-row']);
    expect(await swaps({ similarTo: 'pull-up' })).not.toContain('pull-up');
  });

  it('[RF-SAU-TREINO-014] com texto, a semelhança vem antes da relevância', async () => {
    const h = await makeHarness();
    const items = await search(h, { similarTo: 'barbell-bench-press', text: 'barra' });
    const chest = items.map((i) => i.primaryMuscles.includes('chest'));
    expect(chest[0]).toBe(true);
    expect(chest).toEqual([...chest].sort((a, b) => Number(b) - Number(a)));
  });
});

describe('RF-SAU-EXERCICIO-002 Detalhe do exercício', () => {
  it('[RF-SAU-EXERCICIO-002] C01 Detalhe de um exercício base', async () => {
    const h = await makeHarness();
    const detail = await h.ok<Record<string, unknown>>(PEOPLE.guilherme, 'GetExercise', { exerciseId: 'dumbbell-pullover' });
    expect(detail).toMatchObject({
      origin: 'base',
      name: 'Pullover com halter',
      primaryMuscles: ['back', 'chest'],
      secondaryMuscles: ['triceps'],
      equipment: 'dumbbell_pair',
      illustration: null,
    });
    expect((detail.steps as string[]).length).toBe(3);
    expect((await h.get(PEOPLE.guilherme, 'GetExercise', { exerciseId: 'nao-existe' })).status).toBe(404);
  });

  it('[RF-SAU-EXERCICIO-002] C02 Atalho para o histórico', async () => {
    const h = await makeHarness();
    await h.save(
      session('S1', 'guilherme', '2026-12-01T10:00:00.000Z', [sessionExercise('dumbbell-pullover', sets('2026-12-01T10:00:00.000Z', [12, 12]))]),
      session('S2', 'guilherme', '2026-12-05T10:00:00.000Z', [sessionExercise('dumbbell-pullover', sets('2026-12-05T10:00:00.000Z', [14, 12], [14, 10]))]),
    );
    const last = await h.ok<{ items: Array<{ sessionId: string; estimatedOneRepMaxKg: number }> }>(PEOPLE.guilherme, 'GetExerciseHistory', { memberId: 'guilherme', exerciseId: 'dumbbell-pullover', limit: 1 });
    // 14 × (1 + 12/30) = 19,6 -> 19,5 (arredondado a 0,5 kg)
    expect(last.items).toEqual([expect.objectContaining({ sessionId: 'S2', estimatedOneRepMaxKg: 19.5 })]);
  });

  it('[RF-SAU-EXERCICIO-002] C03 Como o tempo é contado (proposta, 2026-12-24)', async () => {
    const h = await makeHarness();
    await h.save(
      customExercise('X-OLD', 'Cadeirinha antiga', { logType: 'duration' }),
      customExercise('X-TRAIL', 'Trilha', { logType: 'distance_duration' }),
      customExercise('X-ROW', 'Remo da garagem', { logType: 'duration', timerMode: 'stopwatch' }),
      workout('W1', 'guilherme', 'Cardio e core', ['running', 'plank', 'X-ROW', 'dumbbell-pullover'].map((exerciseId) => ({ exerciseId }))),
    );
    const modeOf = async (exerciseId: string) => (await h.ok<{ timerMode?: string }>(PEOPLE.guilherme, 'GetExercise', { exerciseId })).timerMode;
    expect([await modeOf('plank'), await modeOf('running'), await modeOf('dumbbell-pullover')]).toEqual(['countdown', 'stopwatch', undefined]);
    // Exercícios da família de antes do modo: duração conta para baixo; distância e tempo, para cima.
    expect([await modeOf('X-OLD'), await modeOf('X-TRAIL'), await modeOf('X-ROW')]).toEqual(['countdown', 'stopwatch', 'stopwatch']);

    const detail = await h.ok<{ exercises: Array<{ timerMode?: string }> }>(PEOPLE.guilherme, 'GetWorkout', { workoutId: 'W1' });
    expect(detail.exercises.map((e) => e.timerMode)).toEqual(['stopwatch', 'countdown', 'stopwatch', undefined]);
    const found = await search(h, { text: 'cadeirinha antiga' });
    expect(found[0]).toMatchObject({ exerciseId: 'X-OLD', timerMode: 'countdown' });
  });
});

const sixSessions = (h: Harness, memberId = 'guilherme') =>
  h.save(
    ...[1, 2, 3, 4, 5, 6].map((n) => {
      const when = `2026-11-${String(n * 4).padStart(2, '0')}T10:00:00.000Z`;
      return session(`S${memberId}${n}`, memberId, when, [sessionExercise('dumbbell-pullover', sets(when, [10 + n, 12], [10 + n, 12]), n === 6 ? { note: 'banco inclinado' } : {})]);
    }),
  );

describe('RF-SAU-EXERCICIO-005 Histórico do exercício', () => {
  it('[RF-SAU-EXERCICIO-005] C01 Histórico', async () => {
    const h = await makeHarness();
    await sixSessions(h);
    const history = await h.ok<{ items: Array<{ performedAt: string; sets: unknown[]; estimatedOneRepMaxKg: number; volumeKg: number }> }>(PEOPLE.guilherme, 'GetExerciseHistory', { memberId: 'guilherme', exerciseId: 'dumbbell-pullover' });
    expect(history.items).toHaveLength(6);
    expect(history.items[0]).toMatchObject({ performedAt: '2026-11-24T10:00:00.000Z', estimatedOneRepMaxKg: 22.5, volumeKg: 16 * 12 * 2 * 2 });
    expect(history.items.every((i) => i.sets.length === 2)).toBe(true);
    const page = await h.ok<{ items: unknown[]; nextToken: string }>(PEOPLE.guilherme, 'GetExerciseHistory', { memberId: 'guilherme', exerciseId: 'dumbbell-pullover', limit: 4 });
    expect(page.items).toHaveLength(4);
    const rest = await h.ok<{ items: unknown[]; nextToken: string | null }>(PEOPLE.guilherme, 'GetExerciseHistory', { memberId: 'guilherme', exerciseId: 'dumbbell-pullover', limit: 4, nextToken: page.nextToken });
    expect(rest).toMatchObject({ nextToken: null });
    expect(rest.items).toHaveLength(2);
  });

  it('[RF-SAU-EXERCICIO-005] C01 Histórico: a ordem é a do tempo, mesmo com sessões de outro fuso', async () => {
    const h = await makeHarness();
    // 22:00 in Sao Paulo is 01:00 of the next day in UTC: after the one of 23:00Z.
    const [first, last] = ['2026-12-06T23:00:00Z', '2026-12-06T22:00:00-03:00'] as const;
    await h.save(
      workout('W1', 'guilherme', 'Puxar 1', [{ exerciseId: 'dumbbell-pullover' }]),
      session('S-LAST', 'guilherme', last, [sessionExercise('dumbbell-pullover', sets(last, [16, 12]))], { workoutId: 'W1', workoutName: 'Puxar 1' }),
      session('S-FIRST', 'guilherme', first, [sessionExercise('dumbbell-pullover', sets(first, [14, 12]))], { workoutId: 'W1', workoutName: 'Puxar 1' }),
    );
    const history = await h.ok<{ items: Array<{ sessionId: string }> }>(PEOPLE.guilherme, 'GetExerciseHistory', { memberId: 'guilherme', exerciseId: 'dumbbell-pullover' });
    expect(history.items.map((i) => i.sessionId)).toEqual(['S-LAST', 'S-FIRST']);
    const list = await h.ok<{ items: Array<{ lastSessionAt: string }> }>(PEOPLE.guilherme, 'ListWorkouts', { memberId: 'guilherme' });
    expect(list.items[0]?.lastSessionAt).toBe(last);
    // The heavier load came second, so it is the record.
    const summary = await h.ok<{ records: Array<{ kind: string; value: number }> }>(PEOPLE.guilherme, 'GetWorkoutSessionSummary', { sessionId: 'S-LAST' });
    expect(summary.records).toEqual(expect.arrayContaining([expect.objectContaining({ kind: 'max_load', value: 16 })]));
  });

  it('[RF-SAU-EXERCICIO-005] C01 Histórico: cada sessão diz o nome do treino quando foi feita; o treino livre não tem nome', async () => {
    const h = await makeHarness();
    const [first, last] = ['2026-12-06T10:00:00Z', '2026-12-08T10:00:00Z'] as const;
    await h.save(
      workout('W1', 'guilherme', 'Costas', [{ exerciseId: 'dumbbell-pullover' }]),
      session('S-FREE', 'guilherme', last, [sessionExercise('dumbbell-pullover', sets(last, [16, 12]))]),
      session('S-NAMED', 'guilherme', first, [sessionExercise('dumbbell-pullover', sets(first, [14, 12]))], { workoutId: 'W1', workoutName: 'Puxar 1' }),
    );
    const history = await h.ok<{ items: Array<{ sessionId: string; workoutName: string | null }> }>(PEOPLE.guilherme, 'GetExerciseHistory', { memberId: 'guilherme', exerciseId: 'dumbbell-pullover' });
    expect(history.items.map((i) => [i.sessionId, i.workoutName])).toEqual([['S-FREE', null], ['S-NAMED', 'Puxar 1']]);
  });

  it('[RF-SAU-EXERCICIO-005] C02 Durante a execução', async () => {
    const h = await makeHarness();
    await sixSessions(h);
    // Sem sair da execução: só a última sessão (e a "Nota da última vez", RF-SAU-EXECUCAO-006).
    const last = await h.ok<{ items: Array<{ sessionId: string; note?: string }> }>(PEOPLE.guilherme, 'GetExerciseHistory', { memberId: 'guilherme', exerciseId: 'dumbbell-pullover', limit: 1 });
    expect(last.items).toEqual([expect.objectContaining({ sessionId: 'Sguilherme6', note: 'banco inclinado' })]);
  });

  it('[RF-SAU-EXERCICIO-005] C03 Histórico de outro membro', async () => {
    const h = await makeHarness();
    await sixSessions(h, 'marina');
    await sixSessions(h, 'lia');
    expect((await h.ok<{ items: unknown[] }>(PEOPLE.guilherme, 'GetExerciseHistory', { memberId: 'marina', exerciseId: 'dumbbell-pullover' })).items).toHaveLength(6);
    expect((await h.ok<{ items: unknown[] }>(PEOPLE.lia, 'GetExerciseHistory', { memberId: 'lia', exerciseId: 'dumbbell-pullover' })).items).toHaveLength(6);
    expect(await h.refused(PEOPLE.lia, 'GetExerciseHistory', { memberId: 'marina', exerciseId: 'dumbbell-pullover' })).toBe('dependent-own-data-only');
  });
});

describe('RF-SAU-EXERCICIO-006 Recordes pessoais', () => {
  it('[RF-SAU-EXERCICIO-006] C01 Recorde na sessão', async () => {
    const h = await makeHarness();
    await h.save(
      session('M1', 'marina', '2026-12-01T10:00:00.000Z', [sessionExercise('back-squat', sets('2026-12-01T10:00:00.000Z', [60, 10], [60, 10]))]),
      session('M2', 'marina', '2026-12-08T10:00:00.000Z', [sessionExercise('back-squat', sets('2026-12-08T10:00:00.000Z', [62.5, 5]))]),
    );
    const summary = await h.ok<{ records: Array<{ kind: string; value: number }> }>(PEOPLE.marina, 'GetWorkoutSessionSummary', { sessionId: 'M2' });
    expect(summary.records).toEqual([expect.objectContaining({ kind: 'max_load', value: 62.5, exerciseName: 'Agachamento livre' })]);
  });

  it('[RF-SAU-EXERCICIO-006] C02 Lista de recordes', async () => {
    const h = await makeHarness();
    await h.save(
      session('M1', 'marina', '2026-11-20T10:00:00.000Z', [sessionExercise('back-squat', sets('2026-11-20T10:00:00.000Z', [50, 8]))]),
      session('M2', 'marina', '2026-11-27T10:00:00.000Z', [sessionExercise('back-squat', sets('2026-11-27T10:00:00.000Z', [55, 8], [50, 12]))]),
      session('M3', 'marina', '2026-12-04T10:00:00.000Z', [sessionExercise('back-squat', sets('2026-12-04T10:00:00.000Z', [60, 6], [60, 6], [60, 6]))]),
    );
    const { items } = await h.ok<{ items: Array<{ kind: string; value: number; sessionId: string; achievedAt: string; unit: string }> }>(PEOPLE.guilherme, 'ListPersonalRecords', { memberId: 'marina', exerciseId: 'back-squat' });
    const byKind = Object.fromEntries(items.map((r) => [r.kind, r]));
    expect(byKind.max_load).toMatchObject({ value: 60, sessionId: 'M3', achievedAt: '2026-12-04T10:00:00.000Z', unit: 'kg' });
    expect(byKind.max_estimated_1rm).toMatchObject({ value: 72, sessionId: 'M3' }); // 60 × (1 + 6/30) = 72 > 70 (50 × 12)
    expect(byKind.max_reps).toMatchObject({ value: 12, sessionId: 'M2', unit: 'reps' });
    expect(byKind.max_session_volume).toMatchObject({ value: 1080, sessionId: 'M3' });
  });

  it('[RF-SAU-EXERCICIO-006] C02 Lista de recordes: a marca da primeira sessão que ninguém passou (DIV-220)', async () => {
    const h = await makeHarness();
    await h.save(
      session('M1', 'marina', '2026-12-01T10:00:00.000Z', [sessionExercise('back-squat', sets('2026-12-01T10:00:00.000Z', [60, 12]))]),
      session('M2', 'marina', '2026-12-08T10:00:00.000Z', [sessionExercise('back-squat', sets('2026-12-08T10:00:00.000Z', [62.5, 12]))]),
    );
    const { items } = await h.ok<{ items: Array<{ kind: string; value: number; sessionId: string }> }>(PEOPLE.marina, 'ListPersonalRecords', { memberId: 'marina', exerciseId: 'back-squat' });
    const byKind = Object.fromEntries(items.map((r) => [r.kind, r]));
    expect(byKind.max_reps).toMatchObject({ value: 12, sessionId: 'M1' });
    expect(byKind.max_load).toMatchObject({ value: 62.5, sessionId: 'M2' });
  });

  it('[RF-SAU-EXERCICIO-006] C03 Primeira vez não é recorde', async () => {
    const h = await makeHarness();
    await h.save(session('M1', 'marina', '2026-12-01T10:00:00.000Z', [sessionExercise('back-squat', sets('2026-12-01T10:00:00.000Z', [100, 5]))]));
    expect((await h.ok<{ records: unknown[] }>(PEOPLE.marina, 'GetWorkoutSessionSummary', { sessionId: 'M1' })).records).toEqual([]);
    expect((await h.ok<{ items: unknown[] }>(PEOPLE.marina, 'ListPersonalRecords', { memberId: 'marina' })).items).toEqual([]);
  });
});

describe('RF-SAU-EXERCICIO-007 Vídeo de execução do exercício', () => {
  const LINK = 'https://youtu.be/abc123XYZ_0';
  const addedAt = '2026-12-15T10:00:00.000Z';
  const detail = async (h: Harness, exerciseId: string, who: (typeof PEOPLE)[keyof typeof PEOPLE] = PEOPLE.guilherme) =>
    (await h.ok<{ video: { url: string; addedBy: string; addedAt: string } | null }>(who, 'GetExercise', { exerciseId })).video;

  it('[RF-SAU-EXERCICIO-007] C01 Adicionar o vídeo', async () => {
    const h = await makeHarness();
    await h.save(exerciseVideo('dumbbell-pullover', { url: LINK, addedBy: 'guilherme', addedAt }));
    // Todos os membros da família veem, também o dependente com conta.
    for (const who of [PEOPLE.guilherme, PEOPLE.marina, PEOPLE.lia]) expect(await detail(h, 'dumbbell-pullover', who)).toEqual({ url: LINK, addedBy: 'guilherme', addedAt });
    expect(await detail(h, 'back-squat')).toBeNull();
  });

  it('[RF-SAU-EXERCICIO-007] C02 Só a família vê', async () => {
    const h = await makeHarness();
    // O mesmo exercício da base, com vídeo guardado por outra família.
    await h.read.putIfNewer({ ...exerciseVideo('dumbbell-pullover', { url: LINK, addedBy: 'outro', addedAt }), familyId: 'familia-outra' });
    expect(await detail(h, 'dumbbell-pullover')).toBeNull();
    expect(await h.refused(PEOPLE.outsider, 'GetExercise', { exerciseId: 'dumbbell-pullover' })).toBe('not-a-family-member');
  });

  it('[RF-SAU-EXERCICIO-007] C05 Trocar ou tirar o vídeo', async () => {
    const h = await makeHarness();
    const set = (url: string | null) => h.save(exerciseVideo('dumbbell-pullover', url === null ? null : { url, addedBy: 'marina', addedAt }));
    await set(LINK);
    await set('https://youtu.be/outro_VID-1');
    expect((await detail(h, 'dumbbell-pullover', PEOPLE.lia))?.url).toBe('https://youtu.be/outro_VID-1');
    await set(null);
    expect(await detail(h, 'dumbbell-pullover', PEOPLE.lia)).toBeNull();
    // Tirar não deixa marca de exclusão: a família adiciona outro depois.
    await set(LINK);
    expect((await detail(h, 'dumbbell-pullover'))?.url).toBe(LINK);
  });
});
