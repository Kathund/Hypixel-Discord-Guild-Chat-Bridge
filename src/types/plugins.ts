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
  config: PluginConfigOptionJSON[] | null;
  enabledByDefault: boolean;
  canBeDisabled: boolean;
}

export type WithPlugin<T, Plugin extends BasePlugin<Plugin>> = T & { plugin: Plugin };

export function isPluginEntry(relativePath: string): boolean {
  return relativePath === basename(relativePath) || /^index\.(?:js|ts)$/u.test(basename(relativePath));
}

export enum PluginConfigValueType {
  Boolean,
  String,
  DiscordChannel,
  DiscordUser
}

export interface BasePluginConfigOptionJSON {
  name: string;
  description: string | null;
  required: boolean;
  type: PluginConfigValueType;
  defaultValue: string | boolean | null;
}

export interface StringPluginConfigOptionJSON extends BasePluginConfigOptionJSON {
  type: PluginConfigValueType.String;
  defaultValue: string | null;
  minLength: number | null;
  maxLength: number | null;
}

export interface BooleanPluginConfigOptionJSON extends BasePluginConfigOptionJSON {
  type: PluginConfigValueType.Boolean;
  defaultValue: boolean | null;
}

export interface DiscordChannelPluginConfigOptionJSON extends BasePluginConfigOptionJSON {
  type: PluginConfigValueType.DiscordChannel;
  defaultValue: string | null;
  minValues: number | null;
  maxValues: number | null;
}

export interface DiscordUserPluginConfigOptionJSON extends BasePluginConfigOptionJSON {
  type: PluginConfigValueType.DiscordUser;
  defaultValue: string | null;
  minValues: number | null;
  maxValues: number | null;
}

export type PluginConfigOptionJSON =
  | StringPluginConfigOptionJSON
  | BooleanPluginConfigOptionJSON
  | DiscordChannelPluginConfigOptionJSON
  | DiscordUserPluginConfigOptionJSON;
