import { readFileSync } from 'node:fs';
import { isAbsolute, join } from 'node:path';

const FECHAMENTO_HEADING = /(?:^|["'])[ \t]*#{2,3}[ \t]+Fechamento\b.*$/im;
const NEXT_HEADING = /^#{1,3}\s/m;
const CHECKBOX_ITEM = /^\s*[-*]\s+\[([ xX])\]/;
const NOT_APPLICABLE = /n[ãa]o se aplica:\s*\S/i;
const HTML_COMMENT = /<!--[\s\S]*?-->/g;
const PR_CREATE = /(?:^|[;&|(\n]|\$\()\s*gh\s+pr\s+create\b/;
const BODY_FILE = /(?:--body-file|-F)(?:\s+|=)(?:"([^"]*)"|'([^']*)'|(\S+))/;
const INLINE_BODY = /(?:--body|-b)(?:\s|=)/;

const HOW_TO_FIX =
  'O corpo da PR precisa da seção "## Fechamento" (DD-058, .claude/rules/git-workflow.md), com um item por linha: ' +
  '"- [x] ..." para o que foi feito, ou "- [ ] ... não se aplica: <motivo>". Rode a skill /fechar-tarefa antes.';

function deny(reason) {
  process.stdout.write(
    JSON.stringify({
      hookSpecificOutput: {
        hookEventName: 'PreToolUse',
        permissionDecision: 'deny',
        permissionDecisionReason: `${reason} ${HOW_TO_FIX}`,
      },
    }),
  );
  process.exit(0);
}

function bodyFromShellCommand(command, cwd) {
  const file = BODY_FILE.exec(command);
  if (file) {
    const path = file[1] ?? file[2] ?? file[3];
    if (path === '-') deny('O hook não lê o corpo pela entrada padrão. Use --body-file com um arquivo.');
    const fullPath = isAbsolute(path) ? path : join(cwd, path);
    try {
      return readFileSync(fullPath, 'utf8');
    } catch {
      deny(
        `O hook não conseguiu ler o --body-file "${path}". Ele roda antes do comando: escreva o arquivo numa chamada anterior.`,
      );
    }
  }
  if (INLINE_BODY.test(command)) return command;
  return deny('O gh pr create está sem --body nem --body-file, e o hook não tem o que conferir.');
}

function fechamentoSection(body) {
  const heading = FECHAMENTO_HEADING.exec(body);
  if (!heading) return undefined;
  const rest = body.slice(heading.index + heading[0].length);
  const next = NEXT_HEADING.exec(rest);
  return next ? rest.slice(0, next.index) : rest;
}

function problemsIn(section) {
  const items = section.split(/\r?\n/).filter((line) => CHECKBOX_ITEM.test(line));
  if (items.length === 0) return ['a seção "Fechamento" não tem nenhum item com caixa de marcar'];
  return items
    .filter((line) => CHECKBOX_ITEM.exec(line)[1] === ' ' && !NOT_APPLICABLE.test(line))
    .map((line) => `item sem marca e sem "não se aplica: <motivo>": ${line.trim()}`);
}

const input = JSON.parse(readFileSync(0, 'utf8'));
const toolInput = input.tool_input ?? {};
let body;
if (typeof toolInput.command === 'string') {
  if (!PR_CREATE.test(toolInput.command)) process.exit(0);
  body = bodyFromShellCommand(toolInput.command, input.cwd ?? process.cwd());
} else {
  body = toolInput.body ?? '';
}

const section = fechamentoSection(body.replace(HTML_COMMENT, ''));
if (section === undefined) deny('O corpo da PR não tem a seção "Fechamento".');
const problems = problemsIn(section);
if (problems.length > 0) deny(`O fechamento está incompleto: ${problems.join('; ')}.`);
process.exit(0);
