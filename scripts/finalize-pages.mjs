import { copyFileSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const distDirectory = join(dirname(fileURLToPath(import.meta.url)), '..', 'dist');

copyFileSync(join(distDirectory, 'index.html'), join(distDirectory, '404.html'));
writeFileSync(join(distDirectory, '.nojekyll'), '');
