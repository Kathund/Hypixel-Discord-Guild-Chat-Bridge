import { basename } from 'node:path';
import type { BasePlugin } from 'Hypixel-Discord-Guild-Chat-Bridge/Plugins';
import type { DevData, DevName } from 'Hypixel-Discord-Guild-Chat-Bridge/Types';

export interface PluginMetadataJSON {
  name: string;
  id: string;
  author: DevName | DevData;
  description: string | null;
  version: string | null;
  link: string | null;
}

export type WithPlugin<T, Plugin extends BasePlugin<Plugin>> = T & { plugin: Plugin };

export function isPluginEntry(relativePath: string): boolean {
  return relativePath === basename(relativePath) || /^index\.(?:js|ts)$/u.test(basename(relativePath));
}

export enum PluginConfigValueType {
  Boolean,
  String
}

export interface BasePluginConfigValue {
  description: string;
  required: boolean;
}

export interface PluginConfigValueBoolean extends BasePluginConfigValue {
  value: boolean;
  type: PluginConfigValueType.Boolean;
}

export interface PluginConfigValueString extends BasePluginConfigValue {
  value: string;
  type: PluginConfigValueType.String;
  minLength?: number;
  maxLength?: number;
}

export type PluginConfigValue = PluginConfigValueBoolean | PluginConfigValueString;

export interface PluginConfig {
  [key: string]: PluginConfigValue;
}
