import { basename } from 'node:path';
import type BasePlugin from '../plugins/private/BasePlugin.ts';
import type { DevData, DevName } from 'Hypixel-Discord-Guild-Chat-Bridge/Types';

export interface PluginMetadataJSON {
  name: string;
  id: string;
  author: DevName | DevData;
  description: string | null;
  version: string | null;
  link: string | null;
}

export type WithPlugin<T, Plugin extends BasePlugin<Plugin>> = T & Plugin;

export function isPluginEntry(relativePath: string): boolean {
  return relativePath === basename(relativePath) || /^index\.(?:js|ts)$/u.test(basename(relativePath));
}
