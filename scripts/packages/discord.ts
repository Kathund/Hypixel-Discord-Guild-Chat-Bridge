import { GENERATED_SUFFIX, extensionFileNameRegex, saveFile } from '../utils.ts';
import { readFile } from 'node:fs/promises';
import { readdirSafe, upperFirst } from 'Hypixel-Discord-Guild-Chat-Bridge/Utils';

const generatedGroups: string[][] = [];

generatedGroups.push(
  await readdirSafe('./src/discord/buttons', { encoding: 'utf-8', recursive: true }).then((files) =>
    files
      .filter((file) => file.endsWith('.ts') && !file.endsWith('.d.ts'))
      .map(
        (file) =>
          `export type { default as ${upperFirst(file.replaceAll('.ts', 'Button.ts').match(extensionFileNameRegex)?.groups?.name ?? 'UNKNOWN')} } from "./buttons/${file}";`
      )
      .sort((a, b) => a.localeCompare(b))
  )
);
generatedGroups.push(
  await readdirSafe('./src/discord/commands', { encoding: 'utf-8', recursive: true }).then((files) =>
    files
      .filter((file) => file.endsWith('.ts') && !file.endsWith('.d.ts'))
      .map(
        (file) =>
          `export type { default as ${upperFirst(file.replaceAll('.ts', 'Command.ts').match(extensionFileNameRegex)?.groups?.name ?? 'UNKNOWN')} } from "./commands/${file}";`
      )
      .sort((a, b) => a.localeCompare(b))
  )
);
generatedGroups.push(
  await readdirSafe('./src/discord/contextMenus', { encoding: 'utf-8', recursive: true }).then((files) =>
    files
      .filter((file) => file.endsWith('.ts') && !file.endsWith('.d.ts'))
      .map(
        (file) =>
          `export type { default as ${upperFirst(file.replaceAll('.ts', 'ContextMenu.ts').match(extensionFileNameRegex)?.groups?.name ?? 'UNKNOWN')} } from "./contextMenus/${file}";`
      )
      .sort((a, b) => a.localeCompare(b))
  )
);
generatedGroups.push(
  await readdirSafe('./src/discord/modals', { encoding: 'utf-8', recursive: true }).then((files) =>
    files
      .filter((file) => file.endsWith('.ts') && !file.endsWith('.d.ts'))
      .map(
        (file) =>
          `export type { default as ${upperFirst(file.replaceAll('.ts', 'Modal.ts').match(extensionFileNameRegex)?.groups?.name ?? 'UNKNOWN')} } from "./modals/${file}";`
      )
      .sort((a, b) => a.localeCompare(b))
  )
);
generatedGroups.push(
  await readdirSafe('./src/discord/stringSelectMenus', { encoding: 'utf-8', recursive: true }).then((files) =>
    files
      .filter((file) => file.endsWith('.ts') && !file.endsWith('.d.ts'))
      .map(
        (file) =>
          `export type { default as ${upperFirst(file.replaceAll('.ts', 'StringSelectMenu.ts').match(extensionFileNameRegex)?.groups?.name ?? 'UNKNOWN')} } from "./stringSelectMenus/${file}";`
      )
      .sort((a, b) => a.localeCompare(b))
  )
);
generatedGroups.push(
  await readdirSafe('./src/discord/userSelectMenus', { encoding: 'utf-8', recursive: true }).then((files) =>
    files
      .filter((file) => file.endsWith('.ts') && !file.endsWith('.d.ts'))
      .map(
        (file) =>
          `export type { default as ${upperFirst(file.replaceAll('.ts', 'UserSelectMenu.ts').match(extensionFileNameRegex)?.groups?.name ?? 'UNKNOWN')} } from "./userSelectMenus/${file}";`
      )
      .sort((a, b) => a.localeCompare(b))
  )
);

const currentLines = await readFile('./src/discord/index.ts', 'utf-8').then((data) =>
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
await saveFile('./src/discord/index.ts', lines.join('\n'));
