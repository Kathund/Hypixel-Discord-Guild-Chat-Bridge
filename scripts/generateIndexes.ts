import { readdirSafe } from 'Hypixel-Discord-Guild-Chat-Bridge/Utils';
import { saveFile } from './utils.ts';

async function generate(path: string) {
  await saveFile(
    `${path}/index.ts`,
    await readdirSafe(path, { encoding: 'utf-8' }).then((files) =>
      files
        .filter((file) => file.endsWith('.ts') && !file.endsWith('.d.ts') && file !== 'index.ts')
        .map((file) => `export * from "./${file}";`)
        .sort((a, b) => a.localeCompare(b))
        .join('\n')
    )
  );
}

await generate('./src/utils');
await generate('./src/types');

process.exit(0);
