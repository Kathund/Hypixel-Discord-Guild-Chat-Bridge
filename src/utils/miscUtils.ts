import chalk from 'chalk';
import { CommonDevs } from '../private/constants.ts';
import { readdir, stat, unlink } from 'node:fs/promises';
import { resolve } from 'node:path';
import type { DevData, DevName } from '../types/application.ts';
import type { HexColorString, RGBTuple } from 'discord.js';
import type { ObjectEncodingOptions, PathLike } from 'node:fs';

export async function readdirSafe(
  path: PathLike,
  options?:
    | (ObjectEncodingOptions & { withFileTypes?: false | undefined; recursive?: boolean | undefined })
    | BufferEncoding
    | null
): Promise<string[]> {
  try {
    return await readdir(path, options);
  } catch (error: any) {
    if (error.code === 'ENOENT') return [];
    throw error;
  }
}

export async function deleteExpiredFiles(
  directory: string,
  cutoff: number,
  shouldDelete: (fileName: string) => boolean = () => true
): Promise<void> {
  let entries;
  try {
    entries = await readdir(directory, { withFileTypes: true });
  } catch (error) {
    if (error instanceof Error && 'code' in error && error.code === 'ENOENT') return;
    throw error;
  }

  for (const entry of entries) {
    const entryPath = resolve(directory, entry.name);
    if (entry.isDirectory()) {
      await deleteExpiredFiles(entryPath, cutoff, shouldDelete);
    } else if (entry.isFile() && shouldDelete(entry.name) && (await stat(entryPath)).mtimeMs < cutoff) {
      await unlink(entryPath);
    }
  }
}

export function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export function getNestedValue(obj: unknown, path: string): unknown {
  let current = obj;
  for (const key of path.split('.')) {
    if (typeof current !== 'object' || current === null || Array.isArray(current)) return undefined;
    current = Reflect.get(current, key);
  }
  return current;
}

export function displayBigMessage(message: string) {
  const columns = process.stdout.columns;
  const warning = 'IMPORTANT!';
  const padding = ' '.repeat(Math.floor((columns - warning.length + 1) / 2));
  const padding2 = ' '.repeat(Math.floor((columns - message.length + 1) / 2));

  console.log(chalk.bgRed.black(' '.repeat(columns).repeat(3)));
  console.log(chalk.bgRed.black(padding + warning + padding));
  console.log(chalk.bgRed.black(padding2 + message + padding2));
  console.log(chalk.bgRed.black(' '.repeat(columns).repeat(3)));
}

export function hexToRgb(hex: HexColorString): RGBTuple {
  const value = hex.replace(/^#/, '');
  return [parseInt(value.slice(0, 2), 16), parseInt(value.slice(2, 4), 16), parseInt(value.slice(4, 6), 16)];
}

export function convertDevDataToName({ discord, displayName }: DevData, includeMention: boolean = false): string {
  if (includeMention) {
    return `${discord !== undefined ? `${displayName} (@${discord.username} | <@${discord.id}>)` : displayName}`;
  }
  return `${discord !== undefined ? `${displayName} (@${discord.username})` : displayName}`;
}

export function getDevData(data: DevName | DevData): DevData {
  return (typeof data === 'string' ? CommonDevs[data] : data) as DevData;
}
