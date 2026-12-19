import os
import subprocess
import sys

import yaml

GITHUB_BASH_FLAGS = {
    None: ['-e'],
    'bash': ['--noprofile', '--norc', '-eo', 'pipefail'],
}
AGENT_VARIABLE_PREFIXES = ('CLAUDE', 'AI_AGENT')

workflow, project, mode, secret_url = sys.argv[1:5]
repair_applied = sys.argv[5] if len(sys.argv) > 5 else ''
job = yaml.safe_load(open(workflow, encoding='utf-8'))['jobs']['migrations']
job_shell = job.get('defaults', {}).get('run', {}).get('shell')
bash_flags = GITHUB_BASH_FLAGS[job_shell]
job_env = {
    name: str(value).replace('${{ secrets.SUPABASE_DB_URL }}', secret_url).replace('${{ inputs.repair_applied }}', repair_applied)
    for name, value in job.get('env', {}).items()
}
runner_like_env = {
    name: value for name, value in os.environ.items() if not name.upper().startswith(AGENT_VARIABLE_PREFIXES)
}
print('--- shell: bash', ' '.join(bash_flags))
print('--- agent variables left:', sorted(name for name in runner_like_env if 'AGENT' in name.upper() or 'CLAUDE' in name.upper()))
print('--- job env:', {name: value.replace(secret_url, '<secret>') for name, value in job_env.items()})
step_env = {**runner_like_env, **job_env}
for step in job['steps']:
    if 'run' not in step:
        continue
    if mode == 'dump_done' and step['name'].startswith('Stop if a pending migration'):
        print(f'--- SKIP {step["name"]}')
        continue
    print(f'--- {step["name"]}', flush=True)
    result = subprocess.run(
        [os.environ['STEP_BASH'], *bash_flags, '-c', step['run']],
        cwd=project,
        env=step_env,
    )
    if result.returncode != 0:
        print(f'--- FAILED: {step["name"]} (exit {result.returncode})')
        sys.exit(1)
print('--- JOB OK')
