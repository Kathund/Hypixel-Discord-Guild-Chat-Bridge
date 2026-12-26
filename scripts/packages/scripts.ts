import { GENERATED_SUFFIX, extensionFileNameRegex, saveFile } from '../utils.ts';
import { readFile } from 'node:fs/promises';
import { readdirSafe, upperFirst } from 'Hypixel-Discord-Guild-Chat-Bridge/Utils';

const generatedGroups: string[][] = [];

generatedGroups.push(
  await readdirSafe('./src/scripts/scripts', { encoding: 'utf-8', recursive: true }).then((files) =>
    files
      .filter((file) => file.endsWith('.ts') && !file.endsWith('.d.ts'))
      .map(
        (file) =>
          `export type { default as ${upperFirst(file.replaceAll('.ts', 'Scripts.ts').match(extensionFileNameRegex)?.groups?.name ?? 'UNKNOWN')} } from "./scripts/${file}";`
      )
      .sort((a, b) => a.localeCompare(b))
  )
);

const currentLines = await readFile('./src/scripts/index.ts', 'utf-8').then((data) =>
  data.split('\n').filter((line) => {
    if (line.includes('eslint-disable')) return false;
    if (line.endsWith(GENERATED_SUFFIX)) return false;
    return true;
  })
);

const generatedLines = generatedGroups.flatMap((group) => group.map((line) => `${line}${GENERATED_SUFFIX}`));
const lines = [
  ...(generatedLines.length
    ? ['/* eslint-disable @stylistic/line-comment-position */', '/* eslint-disable no-inline-comments */']
    : []),
  '',
  ...generatedLines,
  ...currentLines
];
if (lines.some((line) => line.length > 120)) lines.unshift('/* eslint-disable @stylistic/max-len */');
await saveFile('./src/scripts/index.ts', lines.join('\n'));
