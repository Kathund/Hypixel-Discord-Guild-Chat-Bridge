import zod from 'zod';

export enum ConfigChangeType {
  Move,
  Delete,
  Transform
}

export type JsonPrimitive = string | number | boolean | null;
export type JsonValue = JsonPrimitive | JsonObject | JsonValue[];
export interface JsonObject {
  [key: string]: JsonValue;
}

export type TransformFunction = (value: JsonValue, config: JsonObject) => JsonValue;

export interface MigrationRuleMove {
  key: string;
  change: ConfigChangeType.Move;
}

export interface MigrationRuleDelete {
  change: ConfigChangeType.Delete;
}

export interface MigrationRuleTransform {
  key: string;
  change: ConfigChangeType.Transform;
  transform: TransformFunction;
}

export type MigrationRule = MigrationRuleMove | MigrationRuleDelete | MigrationRuleTransform;
export type MigrationMap = Record<string, MigrationRule>;

export const ConfigDiscordRoleId = zod.string().meta({ description: 'Discord role id' });
export const ConfigDiscordChannelId = zod.string().meta({ description: 'Discord channel id' });
export const ConfigDiscordChannelIdGenerate = zod
  .string()
  .nullable()
  .meta({ description: 'Discord channel id. If null, an auto-generated channel will be used' });
export const ConfigDiscordChannelIdGenerateThread = zod
  .string()
  .nullable()
  .meta({ description: 'Discord channel id. If null, an auto-generated thread will be used' });

export const ConfigAPIHypixel = zod
  .object({
    key: zod.string().meta({ description: 'The Hypixel API key itself' }),
    baseURL: zod
      .url()
      .nullable()
      .meta({ description: 'The base URL for the Hypixel API. If null, the default Hypixel API URL will be used' })
  })
  .meta({ description: 'Configuration for the Hypixel API' });
export const ConfigAPIMowojang = zod
  .object({
    baseURL: zod
      .url()
      .nullable()
      .meta({ description: 'The base URL for the Mowojang API. If null, the default Mowojang API URL will be used' })
  })
  .meta({ description: 'Configuration for the Mowojang API' });
export const ConfigAPI = zod
  .object({ hypixel: ConfigAPIHypixel, mowojang: ConfigAPIMowojang })
  .meta({ description: "Configuration options for API's used inside of the bot" });

export const ConfigBridgeChannel = zod.object({ channel: ConfigDiscordChannelIdGenerate, enabled: zod.boolean() });
export const ConfigBridgeChannels = zod
  .object({ debug: ConfigBridgeChannel, guild: ConfigBridgeChannel, officer: ConfigBridgeChannel })
  .meta({ description: 'Configuration options for the bridge channels' });
export const ConfigBridge = zod
  .object({ channels: ConfigBridgeChannels })
  .meta({ description: 'Configuration options for the chat bridge' });

export const ConfigDiscordEmbedsColors = zod.enum(['Blue', 'Gray', 'Green', 'Pink', 'Red', 'Yellow']);
export type ConfigDiscordEmbedsColors = zod.infer<typeof ConfigDiscordEmbedsColors>;
export const ConfigDiscordRoles = zod
  .object({ staff: ConfigDiscordRoleId })
  .meta({ description: 'Configuration options the discord roles' });
export const ConfigDiscordChannels = zod
  .object({ errorLog: ConfigDiscordChannelIdGenerate })
  .meta({ description: 'Configuration options the discord channels' });
export const ConfigDiscordEmbeds = zod
  .object({
    colors: zod.record(ConfigDiscordEmbedsColors, zod.string()).meta({ description: 'The default colors for embeds' })
  })
  .meta({
    description:
      "Configuration options for embeds. Note that embeds aren't normally used in this project but the colors are used still"
  });
export const ConfigDiscord = zod
  .object({
    token: zod.string().meta({ description: 'The Discord bot token used to authenticate' }),
    serverId: zod.string().meta({ description: 'The Discord server (guild) ID' }),
    roles: ConfigDiscordRoles,
    channels: ConfigDiscordChannels,
    embeds: ConfigDiscordEmbeds
  })
  .meta({ description: 'Configuration options for discord related stuff' });

export const ConfigLogger = zod
  .object({
    saveToFiles: zod.boolean().meta({ description: 'Whether log output should be written to files' }),
    location: zod.string().meta({ description: 'The location of where these files should be saved' }),
    warnForDisabledChannel: zod.boolean().meta({ description: 'Whether the channel disabled warning should be sent' })
  })
  .meta({ description: 'Configuration options for the logger' });

export const ConfigOtherConfigBackups = zod
  .object({
    enabled: zod.boolean().meta({ description: 'Should config backups be made' }),
    location: zod.string().meta({ description: 'The location of where these files should be saved' })
  })
  .meta({ description: 'Configuration options for config backup system' });
export const ConfigOther = zod
  .object({
    configBackups: ConfigOtherConfigBackups,
    sqlitedb: zod.string().meta({ description: 'Path to the sqlite database' })
  })
  .meta({ description: "Configuration options for misc/other stuff or things that don't have a good location" });

export const ConfigMinecraftBot = zod
  .object({
    server: zod.string().meta({ description: 'The Minecraft server address to connect to' }),
    port: zod.number().positive().max(65535).min(1).meta({ description: 'The Minecraft server port to connect to' }),
    version: zod.string().meta({ description: 'The Minecraft version' }),
    accountsLocation: zod.string().meta({ description: 'The file path to Minecraft account credentials' })
  })
  .meta({ description: 'Configuration for the minecraft bot connection' });
export const ConfigMinecraft = zod
  .object({ bot: ConfigMinecraftBot })
  .meta({ description: 'Configuration options for minecraft related stuff' });

export const Config = zod.object({
  $schema: zod.string().meta({ description: '!IMPORTANT DO NOT TOUCH\nConfig schema format path' }),
  configVersion: zod
    .number()
    .int()
    .positive()
    .meta({ description: '!IMPORTANT DO NOT TOUCH\nConfig format version number' }),
  API: ConfigAPI,
  bridge: ConfigBridge,
  discord: ConfigDiscord,
  minecraft: ConfigMinecraft,
  logger: ConfigLogger,
  other: ConfigOther
});
export type Config = zod.infer<typeof Config>;
