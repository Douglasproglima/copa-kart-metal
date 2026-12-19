import os
import subprocess
import sys

import yaml

GITHUB_BASH_FLAGS = {
    None: ['-e'],
    'bash': ['--noprofile', '--norc', '-eo', 'pipefail'],
}

workflow, publishable_key = sys.argv[1:3]
job = yaml.safe_load(open(workflow, encoding='utf-8'))['jobs']['read-production']
bash_flags = GITHUB_BASH_FLAGS[job.get('defaults', {}).get('run', {}).get('shell')]
print('--- shell: bash', ' '.join(bash_flags))
for step in job['steps']:
    step_env = {
        name: str(value)
        .replace('${{ vars.SUPABASE_URL }}', os.environ['PROBE_SUPABASE_URL'])
        .replace('${{ vars.SUPABASE_PUBLISHABLE_KEY }}', publishable_key)
        for name, value in step.get('env', {}).items()
    }
    print(f'--- {step["name"]}', flush=True)
    result = subprocess.run(['bash', *bash_flags, '-c', step['run']], env={**os.environ, **step_env})
    if result.returncode != 0:
        print(f'--- FAILED: {step["name"]} (exit {result.returncode})')
        sys.exit(1)
print('--- JOB OK')
