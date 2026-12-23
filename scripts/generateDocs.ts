import { initMarkdownFile, saveMarkdownFile } from './utils.ts';
import { readdirSafe } from 'Hypixel-Discord-Guild-Chat-Bridge/Utils';
import '../src/private/logger.ts';

process.env.UNIX_TIMESTAMP ||= Date.now().toString();
const scripts = await readdirSafe('./scripts/docs', { recursive: true, encoding: 'utf-8' }).then((files) =>
  files.filter((file) => file.endsWith('.ts'))
);
console.scripts(`Found ${scripts.length} script(s). Running them all`);

for (const file of scripts) {
  console.scripts(`Running ${file}`);
  await import(`./docs/${file}`);
}

await saveMarkdownFile(
  'scripts/README.md',
  await initMarkdownFile('scripts/README.md', 'ScriptsReadme'),
  'ScriptsReadme',
  false
);

process.env.UNIX_TIMESTAMP = '';
process.exit(0);
