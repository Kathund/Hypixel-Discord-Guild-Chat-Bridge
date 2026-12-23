import { readFile } from 'node:fs/promises';
import { readdirSafe, upperFirst } from 'Hypixel-Discord-Guild-Chat-Bridge/Utils';
import { saveFile } from './utils.ts';

const GENERATED_SUFFIX = ' // GENERATED_LINE';
const generatedGroups: string[][] = [];

const extensionFileNameRegex = /(?:^|\/)(?<name>[\w-]+)\.ts$/;
generatedGroups.push(
  await readdirSafe('./src/discord/buttons', { encoding: 'utf-8', recursive: true }).then((files) =>
    files
      .filter((file) => file.endsWith('.ts') && !file.endsWith('.d.ts'))
      .map(
        (file) =>
          `export type { default as ${upperFirst(file.replaceAll('.ts', 'Button.ts').match(extensionFileNameRegex)?.groups?.name ?? 'UNKNOWN')} } from "./discord/buttons/${file}";`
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
          `export type { default as ${upperFirst(file.replaceAll('.ts', 'Command.ts').match(extensionFileNameRegex)?.groups?.name ?? 'UNKNOWN')} } from "./discord/commands/${file}";`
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
          `export type { default as ${upperFirst(file.replaceAll('.ts', 'ContextMenu.ts').match(extensionFileNameRegex)?.groups?.name ?? 'UNKNOWN')} } from "./discord/contextMenus/${file}";`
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
          `export type { default as ${upperFirst(file.replaceAll('.ts', 'Modal.ts').match(extensionFileNameRegex)?.groups?.name ?? 'UNKNOWN')} } from "./discord/modals/${file}";`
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
          `export type { default as ${upperFirst(file.replaceAll('.ts', 'StringSelectMenu.ts').match(extensionFileNameRegex)?.groups?.name ?? 'UNKNOWN')} } from "./discord/stringSelectMenus/${file}";`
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
          `export type { default as ${upperFirst(file.replaceAll('.ts', 'UserSelectMenu.ts').match(extensionFileNameRegex)?.groups?.name ?? 'UNKNOWN')} } from "./discord/userSelectMenus/${file}";`
      )
      .sort((a, b) => a.localeCompare(b))
  )
);
generatedGroups.push(
  await readdirSafe('./src/scripts/scripts', { encoding: 'utf-8', recursive: true }).then((files) =>
    files
      .filter((file) => file.endsWith('.ts') && !file.endsWith('.d.ts'))
      .map(
        (file) =>
          `export type { default as ${upperFirst(file.replaceAll('.ts', 'Scripts.ts').match(extensionFileNameRegex)?.groups?.name ?? 'UNKNOWN')} } from "./scripts/scripts/${file}";`
      )
      .sort((a, b) => a.localeCompare(b))
  )
);

const currentLines = await readFile('./src/pluginAPI.ts', 'utf-8').then((data) =>
  data.split('\n').filter((line) => {
    if (line.includes('eslint-disable')) return false;
    if (line.endsWith(GENERATED_SUFFIX)) return false;
    return true;
  })
);

await saveFile(
  './src/pluginAPI.ts',
  [
    ...[
      '/* eslint-disable @stylistic/line-comment-position */',
      '/* eslint-disable no-inline-comments */',
      '/* eslint-disable @stylistic/max-len */'
    ],
    '',
    ...generatedGroups.flatMap((group) => [...group.map((line) => `${line}${GENERATED_SUFFIX}`), '']),
    ...currentLines
  ].join('\n')
);
process.exit(0);
