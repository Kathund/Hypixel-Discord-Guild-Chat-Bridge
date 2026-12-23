import { readdirSafe } from 'Hypixel-Discord-Guild-Chat-Bridge/Utils';
import '../src/core/logger.ts';

const scripts = await readdirSafe('./scripts/packages', { recursive: true, encoding: 'utf-8' }).then((files) =>
  files.filter((file) => file.endsWith('.ts'))
);
console.scripts(`Found ${scripts.length} script(s). Running them all`);

for (const file of scripts) {
  console.scripts(`Running ${file}`);
  await import(`./packages/${file}`);
}
process.exit(0);
