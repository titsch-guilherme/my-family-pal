import { readFileSync, rmSync, writeFileSync } from 'node:fs';

/** Takes out of a page snapshot what was typed in the password fields, on the line of the field or in its child `text`. */
export const hidePasswords = (snapshot) => {
  let field = -1; // indentation of the password field whose children are being read
  return snapshot
    .split('\n')
    .map((line) => {
      const indent = line.search(/\S/);
      if (indent > field && field >= 0) return line.replace(/^(\s*- text: ).*/, '$1(oculto)');
      field = /^\s*- '?textbox "[^"]*(senha|password)/i.test(line) ? indent : -1;
      return field < 0 ? line : line.replace(/^(\s*- '?textbox "(?:[^"\\]|\\.)*"(?: \[[^\]]*\])*'?: ).+/, '$1(oculto)');
    })
    .join('\n');
};

/**
 * On a failure, Playwright writes the page to `error-context.md`, with the text of every field, and has no option to turn
 * it off. This runs when each test ends and hides the passwords; a file it cannot rewrite is deleted (DIV-2388).
 */
export default class HidePasswordsReporter {
  onTestEnd(_test, result) {
    for (const { name, path } of result.attachments) {
      if (name !== 'error-context' || !path) continue;
      try {
        writeFileSync(path, hidePasswords(readFileSync(path, 'utf8')));
      } catch {
        rmSync(path, { force: true });
      }
    }
  }

  printsToStdio() {
    return false;
  }
}
