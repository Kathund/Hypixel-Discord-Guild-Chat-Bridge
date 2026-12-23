import { GENERATED_SUFFIX, extensionFileNameRegex, saveFile } from '../utils.ts';
import { readFile } from 'node:fs/promises';
import { readdirSafe, upperFirst } from 'Hypixel-Discord-Guild-Chat-Bridge/Utils';

const generatedGroups: string[][] = [];

generatedGroups.push(
  await readdirSafe('./src/database/private', { encoding: 'utf-8', recursive: true }).then((files) =>
    files
      .filter((file) => file.endsWith('.ts') && !file.endsWith('.d.ts') && file !== 'BaseParsedDatabaseItem.ts')
      .map(
        (file) =>
          `export { default as ${upperFirst(file.match(extensionFileNameRegex)?.groups?.name ?? 'UNKNOWN')} } from "./private/${file}";`
      )
      .sort((a, b) => a.localeCompare(b))
  )
);

const currentLines = await readFile('./src/database/index.ts', 'utf-8').then((data) =>
  data.split('\n').filter((line) => {
    if (line.includes('eslint-disable')) return false;
    if (line.endsWith(GENERATED_SUFFIX)) return false;
    return true;
  })
);

await saveFile(
  './src/database/index.ts',
  [
    ...['/* eslint-disable @stylistic/line-comment-position */', '/* eslint-disable no-inline-comments */'],
    '',
    ...generatedGroups.flatMap((group) => [...group.map((line) => `${line}${GENERATED_SUFFIX}`), '']),
    ...currentLines
  ].join('\n')
);
