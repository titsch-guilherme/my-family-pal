// Real-browser check of the on-screen keyboard, of the sheets (RF-APP-TELA-001, RF-APP-TELA-002) and of the navigation
// with a larger font (RF-APP-NAV-004): layout and touch gestures, which jsdom does not have. Chromium cannot open a phone's keyboard, so `visualViewport` is replaced by one
// that shrinks as a phone's does; the touches are real (DevTools protocol).
//
//   pnpm --filter "./apps/web-app/**" --parallel dev          (in another terminal)
//   node apps/web-app/tooling/check-keyboard.mjs [--base http://localhost:3000/app/] [--images <folder>]
//        [--junit <file>]
//
// Needs the `playwright` package resolvable (PW=<path of the package> otherwise).
import { createRequire } from 'node:module';
import { writeFileSync } from 'node:fs';
import path from 'node:path';

const { chromium } = createRequire(import.meta.url)(process.env.PW ?? 'playwright');
const option = (name) => (process.argv.includes(name) ? process.argv[process.argv.indexOf(name) + 1] : undefined);
const base = option('--base') ?? process.env.MFP_WEB_BASE ?? 'http://localhost:3000/app/';
const images = option('--images');
const junit = option('--junit');

const browser = await chromium.launch();
const results = [];
const check = (name, ok, detail) => {
  console.log(`${ok ? '✓' : '✗'} ${name}${detail === undefined ? '' : `  ${JSON.stringify(detail)}`}`);
  results.push({ name, ok });
};

const open = async (route, { width = 390, height = 844, scale = 1 } = {}) => {
  const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: scale, locale: 'pt-BR', hasTouch: true, isMobile: true });
  const page = await context.newPage();
  // The module tour (09-onboarding) would open over the Home of a clean browser.
  await page.addInitScript(() => {
    const seen = Object.fromEntries(['family', 'nutrition', 'health', 'tasks-calendar', 'assistant'].map((id) => [id, 9999]));
    localStorage.setItem('mfp.onboarding.seen', JSON.stringify({ version: 1, seen }));
  });
  await page.addInitScript(() => {
    let keyboard = 0;
    const viewport = Object.assign(new EventTarget(), { offsetTop: 0, scale: 1 });
    Object.defineProperty(viewport, 'height', { get: () => window.innerHeight - keyboard });
    Object.defineProperty(window, 'visualViewport', { configurable: true, value: viewport });
    window.showKeyboard = (px) => {
      keyboard = px;
      viewport.dispatchEvent(new Event('resize'));
    };
  });
  await page.goto(new URL(route, base).href, { waitUntil: 'networkidle' });
  const decline = page.getByRole('button', { name: /^(Recusar|Decline)$/ });
  if (await decline.count()) await decline.first().click();
  await page.waitForTimeout(400);
  return page;
};
const box = async (locator) => {
  const r = await locator.boundingBox();
  return r && { top: Math.round(r.y), bottom: Math.round(r.y + r.height) };
};
const type = async (page, field, keyboard) => {
  await field.focus();
  await page.evaluate((px) => window.showKeyboard(px), keyboard);
  await page.waitForTimeout(300);
};
/** The system's larger font: every text twice its size, the layout in the same pixels. */
const doubleFont = (page, selector) =>
  page.evaluate((all) => {
    const sizes = [...document.querySelectorAll(all)].map((el) => [el, parseFloat(getComputedStyle(el).fontSize), parseFloat(getComputedStyle(el).lineHeight)]);
    for (const [el, size, line] of sizes) {
      el.style.fontSize = `${size * 2}px`;
      if (line) el.style.lineHeight = `${line * 2}px`;
    }
  }, selector);
const picture = (page, name) => (images ? page.screenshot({ path: path.join(images, `${name}.png`) }) : undefined);
const between = (from, to, steps = 12) => Array.from({ length: steps + 1 }, (_, i) => from + ((to - from) * i) / steps);
const drag = async (page, ys, stepMs, sheet) => {
  const session = await page.context().newCDPSession(page);
  const touch = (kind, y) => session.send('Input.dispatchTouchEvent', { type: kind, touchPoints: y === undefined ? [] : [{ x: 190, y }] });
  await touch('touchStart', ys[0]);
  for (const y of ys.slice(1)) {
    await page.waitForTimeout(stepMs);
    await touch('touchMove', y);
  }
  const moved = sheet ? await sheet.evaluate((el) => el.style.transform) : '';
  await touch('touchEnd');
  await page.waitForTimeout(600);
  return moved;
};

{
  const page = await open('foods/new', { height: 700 });
  const field = page.locator('.mfp-field').last();
  await type(page, field.getByRole('textbox'), 300);
  const [f, dock] = [await box(field), await box(page.locator('.mfp-action-dock'))];
  check('[RF-APP-TELA-001] C01 Campo no fim do formulário: last field of the form is whole above the dock', f.top >= 0 && f.bottom <= dock.top, { f, dock });
  check('[RF-APP-TELA-001] C02 Ação principal com o teclado aberto: the dock sits on the keyboard', dock.bottom === 400, dock);
  await picture(page, 'form');
}
{
  const page = await open('foods/new', { width: 320, height: 568 });
  await doubleFont(page, '#root *');
  const input = page.getByRole('textbox').last();
  await type(page, input, 260);
  const f = await box(input);
  check('[RF-APP-TELA-001] C05 Fonte grande e tela baixa: 200% font on a 320 x 568 phone: the field is in view', f.top >= 0 && f.bottom <= 308, f);
  await picture(page, 'form-200');
  await page.locator('.mfp-pane').evaluate((el) => (el.scrollTop = el.scrollHeight));
  await page.waitForTimeout(100);
  const button = await box(page.locator('.mfp-action-dock button').last());
  check('[RF-APP-TELA-001] C05 Fonte grande e tela baixa: the action is reachable', button.top >= 0 && button.bottom <= 308, button);
}
{
  const page = await open('workouts/session?state=descanso');
  const field = page.locator('.mfp-set-row input').first();
  await type(page, field, 300);
  const [f, bottom] = [await box(field), await box(page.locator('.mfp-sx-bottom'))];
  const text = await page.locator('.mfp-sx-bottom').innerText();
  check('[RF-APP-TELA-001] C03 Série do treino durante o descanso: the set, the rest in one line and the action are in view', f.bottom <= bottom.top && bottom.bottom === 544 && /00:\d\d/.test(text) && text.includes('Registrar série'), { f, bottom });
  await picture(page, 'workout');
}
// Short screens: the rest goes away before the set being typed and the action do (RN-APP-TELA-003).
for (const [width, height, keyboard] of [[360, 640, 300], [320, 568, 260], [375, 553, 260]]) {
  const page = await open('workouts/session?state=descanso', { width, height });
  const field = page.locator('.mfp-set-row input').first();
  await type(page, field, keyboard);
  const visible = height - keyboard;
  const [f, bottom, button] = [await box(field), await box(page.locator('.mfp-sx-bottom')), await box(page.getByRole('button', { name: 'Registrar série', exact: true }))];
  const rest = await page.locator('.mfp-rest-timer').count();
  check(`[RF-APP-TELA-001] C05 Fonte grande e tela baixa: workout on ${width} x ${height} with ${visible} px left: no rest panel, the set and the action in view`, rest === 0 && f.top >= 0 && f.bottom <= bottom.top && button.bottom <= visible, { f, bottom, button, rest });
  await picture(page, `workout-${height}`);
  // Taller again (the keyboard closed): the rest is back.
  await page.evaluate(() => window.showKeyboard(0));
  await page.waitForTimeout(300);
  check(`[RF-APP-TELA-001] C05 Fonte grande e tela baixa: workout on ${width} x ${height}: the rest is back when the keyboard closes`, (await page.locator('.mfp-rest-timer').count()) === 1);
}
{
  const page = await open('goals/g-weight?state=registrar', { height: 640 });
  const sheet = page.locator('.mfp-sheet');
  const field = sheet.locator('.mfp-field').last();
  await type(page, field.getByRole('textbox'), 300);
  const [f, s, save] = [await box(field), await box(sheet), await box(sheet.locator('button[type=submit]'))];
  check('[RF-APP-TELA-002] C04 Campo dentro da folha: the sheet goes up; the field and the action are above the keyboard', s.top >= 0 && s.bottom === 340 && save.bottom <= 340 && f.bottom <= save.top, { s, f, save });
  await picture(page, 'sheet-keyboard');
}
{
  const page = await open('goals?state=acoes');
  const sheet = page.locator('.mfp-sheet');
  // The sheet slides in when it opens: measured before the end, its place is 1 px off now and then.
  await sheet.evaluate((el) => Promise.all(el.getAnimations().map((animation) => animation.finished)));
  const { top, bottom } = await box(sheet);
  const short = await drag(page, between(top + 120, top + 160, 8), 60, sheet);
  check('[RF-APP-TELA-002] C02 Desistir de arrastar: a short drag follows the finger and goes back', short === 'translateY(40px)' && (await box(sheet)).top === top, short);
  await drag(page, between(top + 120, top + 120 + (bottom - top) * 0.6), 60);
  check('[RF-APP-TELA-002] C01 Arrastar para fechar: a long drag from the content closes', (await sheet.count()) === 0);
}
{
  const page = await open('workouts/session?state=trocarNaHora', { height: 420 });
  const sheet = page.locator('.mfp-sheet');
  const content = sheet.locator('.mfp-sheet__content');
  const { top, bottom } = await box(sheet);
  await drag(page, between(bottom - 30, bottom - 180), 16);
  const before = await content.evaluate((el) => el.scrollTop);
  const moved = await drag(page, between(bottom - 130, bottom - 90), 30, sheet);
  const after = await content.evaluate((el) => el.scrollTop);
  check('[RF-APP-TELA-002] C03 Folha com conteúdo rolado: in the middle of the content, dragging scrolls it', before > after && after >= 0 && moved === '' && (await box(sheet)).top === top, { before, after, moved });
}
{
  // On the web the larger font is the browser's zoom (RNF-USAB-005): 200% on a 640 px window leaves 320 px for the page.
  // With more than five destinations, "Mais" (a button) is the fifth item of the bar.
  const page = await open('family', { width: 640 / 2, height: 1136 / 2, scale: 2 });
  const labels = await page.locator('.mfp-tab-bar a, .mfp-tab-bar button').evaluateAll((links) =>
    links.map((a) => {
      const walker = document.createTreeWalker(a, NodeFilter.SHOW_TEXT);
      let node = walker.nextNode();
      while (node && node.parentElement.closest('[class*="badge"], [aria-hidden="true"]')) node = walker.nextNode();
      const { fontSize, overflow } = getComputedStyle(node.parentElement);
      const range = document.createRange();
      range.selectNodeContents(node);
      const rects = [...range.getClientRects()];
      const item = a.getBoundingClientRect();
      return { text: node.textContent, size: parseFloat(fontSize), lines: rects.length, cut: overflow === 'hidden' || rects.some((r) => r.left < Math.max(0, item.left - 4) || r.right > Math.min(window.innerWidth, item.right + 4)) };
    }),
  );
  check(`[RF-APP-NAV-004] C04 Fonte grande: the bar labels stay whole, on one line, at 12 px or more, with 200% zoom on a 640 px window`, labels.length === 5 && labels.every((l) => l.size >= 12 && l.lines === 1 && !l.cut), labels);
  await picture(page, 'tab-bar-200');
}

// --- Design system in narrow columns (DIV-2124)
for (const [route, width] of [['diary/targets', 1280], ['diary/targets', 360], ['diary/targets', 320], ['diary/meal/lunch', 840]]) {
  const page = await open(route, { width, height: 720 });
  const legend = page.locator('.mfp-macro-split__legend').first();
  await legend.waitFor();
  const ran = await legend.evaluate((el) =>
    [...el.children].flatMap(({ children: [name, percent] }) => {
      const text = document.createRange();
      text.selectNodeContents(name);
      const over = text.getBoundingClientRect().right - percent.getBoundingClientRect().left;
      return over > 0 ? [`${name.textContent} +${Math.round(over)}px`] : [];
    }),
  );
  check(`MacroSplit at ${width}px (${route}): no name runs over its percentage`, ran.length === 0, ran);
  if (width === 360) {
    // The legend shrinks before it goes under the donut.
    const donut = await box(page.locator('.mfp-macro-split__donut').first());
    const beside = await box(legend);
    check('MacroSplit at 360px (diary/targets): the legend stays beside the donut', beside.top < donut.bottom, { donut, legend: beside });
  }
  await page.context().close();
}

// --- Entry screens in a short window (DIV-2240): centered only when they fit, so that the scroll reaches the top.
for (const [width, height] of [[700, 480], [1000, 420], [700, 1200]]) {
  const page = await open('auth/sign-in?session=password', { width, height });
  const pane = page.locator('.mfp-entry__pane');
  await pane.waitFor();
  const seen = await pane.evaluate((el) => {
    el.scrollTop = 0;
    const drawn = [...el.children].map((child) => child.getBoundingClientRect()).filter((r) => r.height > 0);
    return { pane: el.getBoundingClientRect().top, content: drawn[0].top, left: el.getBoundingClientRect().bottom - drawn.at(-1).bottom };
  });
  const above = seen.content - seen.pane;
  check(`Entry screen on ${width} x ${height}: the top of the content is in reach`, above >= 0, seen);
  // The drawing of the window it fits in does not change.
  if (height === 1200) check(`Entry screen on ${width} x ${height}: the content is centered`, Math.abs(above - seen.left) <= 2, seen);
  await page.context().close();
}

// --- A long question with a larger font on a small phone, upright and on its side (RNF-USAB-005, DIV-2584): the text
// scrolls and the actions stay in view. 180 x 320 is the browser's zoom at 200% on the same phone.
for (const [width, height, font] of [[360, 640, 2], [640, 360, 2], [180, 320, 1], [360, 640, 1]]) {
  const page = await open('diary/add?meal=afternoon_snack', { width, height });
  await page.getByText('Favoritos', { exact: true }).first().click();
  const choose = (name) => page.getByRole('button', { name: `Escolher ${name}` }).first().click();
  await choose('Iogurte natural integral');
  await choose('Granola');
  await page.getByLabel('Buscar alimento ou receita').fill('curry');
  await choose('Frango ao curry com arroz');
  await page.getByText('Escolhidos (3)').click();
  await page.getByRole('button', { name: 'Registrar 3 itens' }).click();
  const dialog = page.locator('.mfp-dialog');
  await dialog.waitFor();
  const started = await page.evaluate(() => document.activeElement.textContent);
  if (font === 2) await doubleFont(page, '.mfp-dialog, .mfp-dialog *');
  await page.waitForTimeout(100);
  await picture(page, `dialog-${width}x${height}-${font}`);
  const buttons = await Promise.all((await dialog.getByRole('button').all()).map(box));
  const reach = async (end) => {
    await dialog.evaluate((el, last) => (el.scrollTop = last ? el.scrollHeight : 0), end);
    await page.waitForTimeout(50);
    return { title: await box(dialog.locator('.mfp-dialog__title')), body: await box(dialog.locator('.mfp-dialog__body')), actions: await box(dialog.locator('.mfp-dialog__actions')) };
  };
  const [whole, top, bottom] = [await box(dialog), await reach(false), await reach(true)];
  const ok = whole.top >= 0 && whole.bottom <= height && buttons.length === 2 && buttons.every((b) => b.top >= 0 && b.bottom <= height) && top.title.top >= 0 && bottom.body.bottom <= bottom.actions.top;
  check(`Dialog on ${width} x ${height}, text at ${font * 100}%: the actions are in view and all the text is in reach`, ok, { whole, buttons, top, bottom });
  await picture(page, `dialog-${width}x${height}-${font}-end`);
  // By the keyboard alone: the list of items, which scrolls inside the dialog, is one stop before "Cancelar".
  await dialog.getByRole('button', { name: 'Cancelar' }).focus();
  await page.keyboard.press('Shift+Tab');
  const list = dialog.getByRole('list');
  const focused = await list.evaluate((el) => el === document.activeElement);
  for (let i = 0; i < 20; i += 1) {
    await page.keyboard.press('ArrowDown');
    await page.waitForTimeout(40);
  }
  await page.waitForTimeout(300);
  const hidden = await list.evaluate((el) => Math.round(el.scrollHeight - el.clientHeight - el.scrollTop));
  const [end, row] = [await box(list), await box(dialog.locator('.mfp-dialog__actions'))];
  check(`Dialog on ${width} x ${height}, text at ${font * 100}%: the keyboard alone reaches the end of the list`, started === 'Cancelar' && focused && hidden <= 1 && end.bottom <= row.top, { started, focused, hidden, end, row });
  await picture(page, `dialog-${width}x${height}-${font}-list`);
  await page.context().close();
}

// --- A question with a field (the password that confirms deleting the account): in focus, it stays above the actions,
// also with the on-screen keyboard open (review of PR 1068).
for (const [width, height, font, keyboard] of [[360, 640, 2, 0], [360, 640, 2, 300], [640, 360, 1, 0], [360, 640, 1, 300]]) {
  const page = await open('family/members/m-marina1?session=with-password', { width, height });
  const press = async (name) => {
    await page.getByText(name, { exact: true }).last().click();
    await page.waitForTimeout(500);
  };
  await press('Tornar administrador');
  await press('Tornar administrador');
  await page.getByRole('button', { name: 'Voltar para Família' }).or(page.getByRole('link', { name: 'Voltar para Família' })).first().click();
  await page.waitForTimeout(500);
  await page.getByText('Guilherme (você)').last().click();
  await page.waitForTimeout(500);
  // The service asks for the password again when the sign-in is not recent.
  await page.evaluate(() => sessionStorage.setItem('mfp.dev-fake.old-sign-in', '1'));
  await press('Excluir conta');
  await press('Excluir minha conta');
  const dialog = page.locator('.mfp-dialog');
  await dialog.locator('input').waitFor();
  if (font === 2) await doubleFont(page, '.mfp-dialog, .mfp-dialog *');
  await page.evaluate(() => document.activeElement.blur());
  await dialog.evaluate((el) => (el.scrollTop = 0));
  await page.waitForTimeout(100);
  if (keyboard) await type(page, dialog.locator('input'), keyboard);
  else await dialog.locator('input').focus();
  await page.waitForTimeout(300);
  const visible = height - keyboard;
  const [whole, field, actions] = [await box(dialog), await box(dialog.locator('input')), await box(dialog.locator('.mfp-dialog__actions'))];
  const flows = await dialog.evaluate((el) => el.hasAttribute('data-actions-flow'));
  check(`Dialog with a field on ${width} x ${height}, text at ${font * 100}%, ${visible} px left: the field in focus is not covered`, whole.top >= 0 && whole.bottom <= visible && field.top >= whole.top && field.bottom <= Math.min(actions.top, visible), { whole, field, actions, flows });
  await picture(page, `dialog-field-${width}x${height}-${font}-${keyboard}`);
  const seen = [];
  for (const button of await dialog.locator('.mfp-dialog__actions button').all()) {
    // Leaving the field closes the phone's keyboard, so with it open the buttons are measured as they are.
    if (!keyboard) await button.focus();
    await page.waitForTimeout(100);
    seen.push(await box(button));
  }
  check(`Dialog with a field on ${width} x ${height}, text at ${font * 100}%, ${visible} px left: the actions are in reach`, seen.length > 1 && seen.every((b) => b.top >= 0 && b.bottom <= visible), seen);
  await page.context().close();
}

// --- Four actions, one under the other, in a low screen: they leave room for the question (review of PR 1068).
for (const [width, height, font] of [[640, 360, 2], [320, 320, 1], [320, 256, 1], [360, 640, 1]]) {
  const page = await open('tasks', { width: 360, height: 640 });
  await page.locator('.mfp-task-item__text', { hasText: 'Levar o lixo' }).first().click();
  await page.waitForTimeout(400);
  await page.getByText('Excluir', { exact: true }).first().click();
  const dialog = page.locator('.mfp-dialog');
  await dialog.waitFor();
  await page.setViewportSize({ width, height });
  if (font === 2) await doubleFont(page, '.mfp-dialog, .mfp-dialog *');
  await page.waitForTimeout(100);
  await dialog.evaluate((el) => (el.scrollTop = 0));
  await page.waitForTimeout(50);
  const [whole, title, actions] = [await box(dialog), await box(dialog.locator('.mfp-dialog__title')), await box(dialog.locator('.mfp-dialog__actions'))];
  const seen = [];
  for (const button of await dialog.getByRole('button').all()) {
    await button.focus();
    await page.waitForTimeout(100);
    seen.push(await box(button));
  }
  const room = Math.min(actions.top, whole.bottom) - whole.top;
  check(`Dialog with four actions on ${width} x ${height}, text at ${font * 100}%: half of it is for the question and each action is in reach`, seen.length === 4 && title.top >= whole.top && room * 2 >= Math.min(whole.bottom - whole.top, actions.top - whole.top) && seen.every((b) => b.top >= 0 && b.bottom <= height), { whole, title, actions, room, seen });
  await picture(page, `dialog-four-${width}x${height}-${font}`);
  await page.context().close();
}

// --- The workout with a larger font, during the rest (RNF-USAB-005, DIV-2585): the names of the columns do not run over
// each other, and every button of the rest and every field of the sets is inside the screen.
for (const [width, height, font] of [[360, 640, 2], [320, 568, 2], [320, 568, 1], [360, 640, 1]]) {
  const page = await open('workouts/session?state=descanso', { width, height });
  if (font === 2) await doubleFont(page, '#root *');
  await page.waitForTimeout(200);
  const seen = await page.evaluate((screen) => {
    // The text itself, not its cell: a name wider than its column overflows the cell.
    const text = (el) => {
      const range = document.createRange();
      range.selectNodeContents(el);
      const r = range.getBoundingClientRect();
      return { left: Math.round(r.left), right: Math.round(r.right) };
    };
    const names = [...document.querySelector('.mfp-set-table__head').children].filter((el) => !el.querySelector('.mfp-visually-hidden')).map(text);
    const controls = [...document.querySelectorAll('.mfp-rest-timer button, .mfp-set-table button, .mfp-set-table input')].map((el) => [el.getAttribute('aria-label') ?? el.textContent, el.getBoundingClientRect()]);
    return { names, count: controls.length, out: controls.filter(([, r]) => r.left < 0 || r.right > screen + 0.5).map(([name]) => name) };
  }, width);
  const apart = seen.names.every((r, i) => r.right <= width && (i === 0 || r.left >= seen.names[i - 1].right));
  check(`Workout on ${width} x ${height}, text at ${font * 100}%: the names of the columns are apart and the controls are inside the screen`, seen.names.length === 3 && apart && seen.count > 5 && seen.out.length === 0, seen);
  await picture(page, `workout-rest-${width}-${font}`);
  await page.context().close();
}

// --- The unit at the end of a field ("kcal", "min") with a larger font: whole, and what is typed does not run over it.
for (const [route, font] of [['foods/new', 2], ['recipes/new', 2], ['foods/new', 1], ['recipes/new', 1]]) {
  const page = await open(route, { width: 360, height: 640 });
  if (font === 2) await doubleFont(page, '#root *');
  await page.waitForTimeout(100);
  const units = await page.locator('.mfp-field__unit').evaluateAll((all) =>
    all.map((unit) => {
      const input = unit.parentElement.querySelector('input');
      const [field, range] = [input.getBoundingClientRect(), document.createRange()];
      range.selectNodeContents(unit);
      const text = range.getBoundingClientRect();
      return { unit: unit.textContent, gap: Math.round(text.left - (field.right - parseFloat(getComputedStyle(input).paddingRight))), end: Math.round(field.right - text.right) };
    }),
  );
  check(`Units of the fields of ${route}, text at ${font * 100}%: whole and apart from the value`, units.length > 0 && units.every((u) => u.gap >= 4 && u.end >= 0), units);
  await page.context().close();
}

// The narrow field beside the measure: the value typed is read whole.
for (const [width, font] of [[320, 2], [360, 2], [320, 1], [360, 1]]) {
  const page = await open('foods/alimento-pao-de-queijo-da-vo/measures', { width, height: 640 });
  if (font === 2) await doubleFont(page, '#root *');
  const field = page.locator('.mfp-nutri-qty .mfp-field--unit input');
  await field.fill('250');
  const seen = await field.evaluate((input) => {
    const style = getComputedStyle(input);
    const text = document.createElement('canvas').getContext('2d');
    text.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
    return { room: input.getBoundingClientRect().width - 2 * parseFloat(style.borderLeftWidth) - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight), value: Math.ceil(text.measureText(input.value).width), beside: Math.abs(input.getBoundingClientRect().top - input.closest('.mfp-nutri-qty').querySelector('select').getBoundingClientRect().top) < 4 };
  });
  check(`"Equivale a" on ${width}, text at ${font * 100}%: "250" is read whole`, seen.room >= seen.value && (font === 2 || seen.beside), seen);
  await page.context().close();
}

// --- Food with a larger text (RNF-USAB-005, DIV-2586): the summary of the day stays in its card, no name of a row loses its end,
// the current section is in view and every destination of the bar is on the screen. 320 px at 100% is the 200% zoom.
for (const [route, width, font] of [['diary', 390, 2], ['diary', 360, 2], ['diary', 320, 1], ['foods', 320, 1], ['menu/meal?date=2026-12-08&meal=lunch', 360, 2], ['menu/meal?date=2026-12-08&meal=lunch', 320, 1], ['family', 360, 2], ['settings/navigation?persona=semfalha', 360, 2], ['measurements', 360, 2], ['family/preferences', 360, 2]]) {
  const page = await open(route, { width, height: 740 });
  if (font === 2) {
    await doubleFont(page, '#root *');
    // Chromium keeps the answer of a container query in `em` until the container changes its size.
    await page.setViewportSize({ width: width + 1, height: 740 });
    await page.waitForTimeout(150);
    await page.setViewportSize({ width, height: 740 });
  }
  await page.waitForTimeout(300);
  const seen = await page.evaluate(() => {
    const ink = (el) => {
      const range = document.createRange();
      range.selectNodeContents(el);
      return range.getBoundingClientRect();
    };
    const card = document.querySelector('.mfp-energy-summary')?.getBoundingClientRect();
    const words = [...document.querySelectorAll('.mfp-energy-summary__side, .mfp-energy-summary__center, .mfp-energy-summary__macro dt, .mfp-energy-summary__macro dd')].map((el) => [el.textContent, ink(el)]);
    const over = words.flatMap(([a, p], i) => words.slice(i + 1).filter(([, q]) => p.left < q.right - 1 && q.left < p.right - 1 && p.top < q.bottom - 1 && q.top < p.bottom - 1).map(([b]) => `${a} x ${b}`));
    const track = document.querySelector('.mfp-segmented')?.getBoundingClientRect();
    const current = document.querySelector('.mfp-segmented [aria-current="page"]')?.getBoundingClientRect();
    return {
      page: document.documentElement.scrollWidth - innerWidth,
      card: Boolean(card),
      out: card ? words.filter(([, r]) => r.left < card.left || r.right > card.right).map(([w]) => w) : [],
      over,
      cut: [...document.querySelectorAll('.mfp-list-item__title')].filter((el) => el.scrollWidth > el.clientWidth + 1).map((el) => el.textContent),
      rows: document.querySelectorAll('.mfp-list-item__title').length,
      // A badge or the buttons of a row are inside it, whole, and under the name with the large text.
      ends: [...document.querySelectorAll('.mfp-list-item__trailing .mfp-badge, .mfp-list-item__trailing button')].map((el) => [el.getBoundingClientRect(), el.closest('.mfp-list-item')]).filter(([r, row]) => r.width < 20 || r.right > row.getBoundingClientRect().right || r.top < row.querySelector('.mfp-list-item__title').getBoundingClientRect().bottom - 1).length,
      // The track is placed when the screen opens, before this check doubles the text: only the normal text tells.
      section: !current || (current.left >= track.left - 1 && current.right <= track.right + 1),
      bar: [...document.querySelectorAll('.mfp-tab-bar__item')].filter((el) => el.getBoundingClientRect().right > innerWidth + 0.5).length,
    };
  });
  const drawn = route === 'diary' ? seen.card : route === 'foods' ? true : seen.rows > 0;
  check(`${route} on ${width}, text at ${font * 100}%: nothing leaves the screen, runs over or loses its end`, drawn && seen.page <= 0 && !seen.out.length && !seen.over.length && !seen.cut.length && (font === 1 || seen.ends === 0) && (font === 2 || seen.section) && seen.bar === 0, seen);
  await picture(page, `food-${route.replace(/\W.*/, '')}-${width}-${font}`);
  await page.context().close();
}

// With the normal text the rows keep the approved drawing: the calories stay beside the name, even in a panel of a 360 px phone.
for (const width of [360, 390]) {
  const page = await open('recipes/receita-frango-ao-curry-com-arroz', { width, height: 740 });
  await page.locator('.mfp-list-item__trailing').first().waitFor();
  const rows = await page.locator('.mfp-list-item:has(> .mfp-list-item__trailing)').evaluateAll((all) =>
    all.map((row) => {
      const [name, end] = ['.mfp-list-item__content', '.mfp-list-item__trailing'].map((part) => row.querySelector(part).getBoundingClientRect());
      return { height: Math.round(row.getBoundingClientRect().height), beside: end.left >= name.right && end.top < name.bottom };
    }),
  );
  check(`Ingredients of a recipe on ${width}, text at 100%: the calories stay beside the name`, rows.length > 3 && rows.every((r) => r.beside && r.height === 64), rows);
  await page.context().close();
}

// The landing draws the same rows in narrow cards. It is another server: run it with `pnpm local:up --only web-app,landing-page`.
const landing = option('--landing') ?? process.env.MFP_LANDING_BASE ?? 'http://localhost:3300/';
if (!(await fetch(landing).then((r) => r.ok, () => false))) console.log(`- rows of the landing not checked: nothing answers at ${landing}`);
else
  for (const [route, width] of [['pt-br/', 360], ['pt-br/', 840], ['pt-br/', 1280], ['pt-br/features/', 360], ['pt-br/features/', 840]]) {
    const page = await open(new URL(route, landing).href, { width, height: 800 });
    await page.locator('.mfp-list-item__trailing').first().waitFor({ state: 'attached' });
    const rows = await page.locator('.mfp-list-item:has(> .mfp-list-item__trailing)').evaluateAll((all) =>
      all.filter((row) => row.getClientRects().length).map((row) => row.querySelector('.mfp-list-item__trailing').getBoundingClientRect().left >= row.querySelector('.mfp-list-item__content').getBoundingClientRect().right),
    );
    check(`Landing ${route} on ${width}, text at 100%: the badges stay beside the names`, rows.length > 0 && rows.every(Boolean), rows);
    if (width === 360) {
      await doubleFont(page, 'body *');
      // Chromium keeps the answer of a query in `em` until the container changes width.
      await page.setViewportSize({ width: width + 1, height: 800 });
      await page.setViewportSize({ width, height: 800 });
      const cut = await page.locator('.mfp-list-item__title').evaluateAll((all) => all.filter((t) => t.scrollWidth > t.clientWidth).map((t) => t.textContent));
      check(`Landing ${route} on ${width}, text at 200%: no name of the samples is cut`, cut.length === 0, cut);
    }
    await page.context().close();
  }

// Nothing of the landing leaves the page: 320 px is the 200% zoom, and the text alone may be twice its size (RNF-USAB-005).
if (await fetch(landing).then((r) => r.ok, () => false))
  for (const [route, width, font] of [['pt-br/', 320, 1], ['pt-br/', 360, 2], ['pt-br/', 840, 2], ['pt-br/', 1024, 2], ['pt-br/privacy/', 320, 1], ['pt-br/privacy/', 390, 2]]) {
    const page = await open(new URL(route, landing).href, { width, height: 800 });
    await page.locator('.mfp-site-footer').waitFor();
    if (font === 2) {
      await doubleFont(page, 'body, body *');
      await page.setViewportSize({ width: width + 1, height: 800 });
      await page.setViewportSize({ width, height: 800 });
    }
    // The emulated phone widens its page to what overflows, so the width asked for is the one to compare with.
    const wide = await page.evaluate(() => document.documentElement.scrollWidth);
    check(`Landing ${route} on ${width}, text at ${font * 100}%: nothing leaves the page`, wide <= width, wide);
    await page.context().close();
  }

// The answer of the link of the waiting list does not push the page, nor does a check that fails, as leaving without a
// token does (RNF-LANDING-DESEMP-001, DIV-543); and the skip link stays out of the page until it has the focus, also in
// large text.
if (await fetch(landing).then((r) => r.ok, () => false)) {
  for (const [route, answer, viewport] of [
    ['pt-br/waitlist/confirm/', 'h1', { width: 390, height: 664 }],
    ['waitlist/leave/', '.lp-wl [role="alert"]', { width: 390, height: 664 }],
    ['waitlist/leave/', '.lp-wl [role="alert"]', { width: 1280, height: 720 }],
  ]) {
    const page = await open(new URL('pt-br/', landing).href, viewport);
    await page.addInitScript(() => {
      globalThis.shifted = 0;
      new PerformanceObserver((list) => list.getEntries().forEach((e) => (globalThis.shifted += e.hadRecentInput ? 0 : e.value))).observe({ type: 'layout-shift', buffered: true });
    });
    await page.goto(new URL(route, landing).href);
    await page.locator(answer).waitFor();
    await page.waitForTimeout(500);
    const shifted = await page.evaluate(() => globalThis.shifted);
    check(`Landing ${route} on ${viewport.width}: the answer moves the page by 0.1 at most`, shifted <= 0.1, shifted);
    await page.context().close();
  }
  const page = await open(new URL('pt-br/', landing).href, { width: 390, height: 664 });
  await doubleFont(page, 'body, body *');
  const skip = page.locator('.mfp-site-header__skip');
  const bottom = () => skip.evaluate((el) => el.getBoundingClientRect().bottom);
  const hidden = await bottom();
  await skip.focus();
  const focused = await bottom();
  check('Landing, text at 200%: the skip link shows only with the focus', hidden <= 0 && focused > 0, { hidden, focused });
  await page.context().close();
}

// A track that scrolls and is not navigation: the option chosen comes into view (RNF-USAB-005).
{
  const page = await open('goals', { width: 360, height: 800 });
  const track = page.locator('.mfp-segmented[role="tablist"]').first();
  await track.waitFor();
  await doubleFont(page, 'body *');
  // Not Playwright's click, which would scroll the track itself.
  await track.getByRole('tab').last().evaluate((el) => el.click());
  await page.waitForTimeout(300);
  const seen = await track.evaluate((el) => {
    const [box, at] = [el.getBoundingClientRect(), el.querySelector('[aria-selected="true"]').getBoundingClientRect()];
    return { scrolls: el.scrollWidth > el.clientWidth, last: el.lastElementChild.getAttribute('aria-selected'), view: at.left >= box.left && at.right <= box.right };
  });
  check('Status of the goals on 360, text at 200%: the current option is in view', seen.scrolls && seen.last === 'true' && seen.view, seen);
  await page.context().close();
}

await browser.close();
const failures = results.filter((r) => !r.ok);
if (junit) {
  const text = (v) => v.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  const cases = results.map((r) => `    <testcase classname="apps/web-app/tooling/check-keyboard.mjs" name="${text(r.name)}" time="0">${r.ok ? '' : '<failure/>'}</testcase>`);
  const totals = `tests="${results.length}" failures="${failures.length}"`;
  writeFileSync(junit, `<?xml version="1.0" encoding="UTF-8"?>\n<testsuites ${totals}>\n  <testsuite name="check-keyboard" ${totals}>\n${cases.join('\n')}\n  </testsuite>\n</testsuites>\n`);
}
console.log(failures.length ? `\n${failures.length} failure(s)` : '\nall passed');
process.exitCode = failures.length ? 1 : 0;
