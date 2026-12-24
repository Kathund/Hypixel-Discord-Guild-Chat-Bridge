import zod from 'zod';
// eslint-disable-next-line HypixelDiscordGuildChatBridge/enforce-no-relative-package-imports
import { PluginConfigValueType } from './plugins.ts';

export interface DatabaseMigrationFile {
  start: number;
  end: number;
  path: string;
}

export interface MetadataEntry<K extends string> {
  key: K;
  value: string;
}

export interface DatabaseSearchFilters<Sort extends string = 'LastUpdated'> {
  limit?: number;
  sort?: Sort | 'LastUpdated' | 'None';
  sortDirection?: 'ASC' | 'DESC';
}

export const BaseDatabaseItem = zod.object({ id: zod.string(), lastUpdated: zod.int().positive() });
export type BaseDatabaseItem = zod.infer<typeof BaseDatabaseItem>;

export const DatabaseBoolean = zod
  .union([zod.literal(0), zod.literal(1)])
  .meta({ description: "Boolean type isn't support by sql so we need to use 0 1 as a boolean" });

export const DatabasePlugin = BaseDatabaseItem.extend({ enabled: DatabaseBoolean });
export type DatabasePlugin = zod.infer<typeof DatabasePlugin>;

export const DatabasePluginConfigValue = BaseDatabaseItem.extend({
  configKey: zod.string(),
  type: zod.enum(PluginConfigValueType),
  value: zod.string()
});
export type DatabasePluginConfigValue = zod.infer<typeof DatabasePluginConfigValue>;

export type DatabaseItem = DatabasePlugin | DatabasePluginConfigValue;

export const DatabaseItemNames = ['plugin'] as const;
export type DatabaseItemName = (typeof DatabaseItemNames)[number];
export function isDatabaseItemName(value: string): value is DatabaseItemName {
  return (DatabaseItemNames as readonly string[]).includes(value);
}
