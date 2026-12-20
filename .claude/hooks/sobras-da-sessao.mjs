import { execFileSync } from 'node:child_process';
import { readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const APP_PORTS = [4200, ...Array.from({ length: 10 }, (_, offset) => 4300 + offset)];

function run(command, args, cwd) {
  try {
    return execFileSync(command, args, { cwd, encoding: 'utf8', timeout: 4000, stdio: ['ignore', 'pipe', 'ignore'] });
  } catch {
    return '';
  }
}

function goneBranches(cwd) {
  return run('git', ['for-each-ref', '--format=%(refname:short) %(upstream:track)', 'refs/heads'], cwd)
    .split(/\r?\n/)
    .filter((line) => line.includes('[gone]'))
    .map((line) => line.split(' ')[0]);
}

function worktreesOn(branches, cwd) {
  const worktrees = [];
  let path;
  for (const line of run('git', ['worktree', 'list', '--porcelain'], cwd).split(/\r?\n/)) {
    if (line.startsWith('worktree ')) path = line.slice('worktree '.length);
    if (line.startsWith('branch refs/heads/') && branches.includes(line.slice('branch refs/heads/'.length))) {
      worktrees.push(path);
    }
  }
  return worktrees;
}

function listeningAppPorts() {
  const listening = run('netstat', ['-ano', '-p', 'TCP'], undefined);
  return APP_PORTS.filter((port) => new RegExp(`:${String(port)}\\s+\\S+\\s+LISTENING`).test(listening));
}

const input = JSON.parse(readFileSync(0, 'utf8'));
const cwd = input.cwd ?? process.cwd();
const branches = goneBranches(cwd);
const findings = [
  ...worktreesOn(branches, cwd).map((path) => `worktree com a branch já apagada no remoto: ${path}`),
  ...branches.map((branch) => `branch local [gone]: ${branch}`),
  ...listeningAppPorts().map((port) => `servidor ouvindo na porta ${String(port)}`),
];

const memory = join(tmpdir(), `ckm-sobras-${String(input.session_id ?? 'sem-sessao')}.txt`);

if (findings.length === 0) {
  rmSync(memory, { force: true });
  process.exit(0);
}

const message = findings.join('\n');
let previous = '';
try {
  previous = readFileSync(memory, 'utf8');
} catch {
  previous = '';
}
if (message === previous) process.exit(0);

writeFileSync(memory, message);
process.stdout.write(
  JSON.stringify({
    systemMessage: `Sobras para conferir (DD-058). Remova só o que é desta sessão, com a skill /fechar-tarefa:\n${message}`,
  }),
);
process.exit(0);
