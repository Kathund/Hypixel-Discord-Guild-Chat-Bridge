# Configuration

This document is generated from the Zod config schema in [`src/types/config.ts`](/src/types/config.ts)

# <Root>

| Key             | Type     | Description                                                                          |
| --------------- | -------- | ------------------------------------------------------------------------------------ |
| `$schema`       | `string` | !IMPORTANT DO NOT TOUCH Config schema format path                                    |
| `configVersion` | `number` | !IMPORTANT DO NOT TOUCH Config format version number                                 |
| `API`           | `object` | Configuration options for API's used inside of the bot                               |
| `bridge`        | `object` | Configuration options for the chat bridge                                            |
| `discord`       | `object` | Configuration options for discord related stuff                                      |
| `minecraft`     | `object` | Configuration options for minecraft related stuff                                    |
| `logger`        | `object` | Configuration options for the logger                                                 |
| `other`         | `object` | Configuration options for misc/other stuff or things that don't have a good location |

## API

| Key        | Type     | Description                        |
| ---------- | -------- | ---------------------------------- |
| `hypixel`  | `object` | Configuration for the Hypixel API  |
| `mowojang` | `object` | Configuration for the Mowojang API |

### hypixel

| Key       | Type             | Description                                                                         |
| --------- | ---------------- | ----------------------------------------------------------------------------------- |
| `key`     | `string`         | The Hypixel API key itself                                                          |
| `baseURL` | `string OR null` | The base URL for the Hypixel API. If null, the default Hypixel API URL will be used |

### mowojang

| Key       | Type             | Description                                                                           |
| --------- | ---------------- | ------------------------------------------------------------------------------------- |
| `baseURL` | `string OR null` | The base URL for the Mowojang API. If null, the default Mowojang API URL will be used |

## bridge

| Key        | Type     | Description                                   |
| ---------- | -------- | --------------------------------------------- |
| `channels` | `object` | Configuration options for the bridge channels |

### channels

| Key       | Type     | Description |
| --------- | -------- | ----------- |
| `debug`   | `object` |             |
| `guild`   | `object` |             |
| `officer` | `object` |             |

#### debug

| Key       | Type             | Description                                                         |
| --------- | ---------------- | ------------------------------------------------------------------- |
| `channel` | `string OR null` | Discord channel id. If null, an auto-generated channel will be used |
| `enabled` | `boolean`        |                                                                     |

#### guild

| Key       | Type             | Description                                                         |
| --------- | ---------------- | ------------------------------------------------------------------- |
| `channel` | `string OR null` | Discord channel id. If null, an auto-generated channel will be used |
| `enabled` | `boolean`        |                                                                     |

#### officer

| Key       | Type             | Description                                                         |
| --------- | ---------------- | ------------------------------------------------------------------- |
| `channel` | `string OR null` | Discord channel id. If null, an auto-generated channel will be used |
| `enabled` | `boolean`        |                                                                     |

## discord

| Key        | Type     | Description                                                                                                           |
| ---------- | -------- | --------------------------------------------------------------------------------------------------------------------- |
| `token`    | `string` | The Discord bot token used to authenticate                                                                            |
| `serverId` | `string` | The Discord server (guild) ID                                                                                         |
| `roles`    | `object` | Configuration options the discord roles                                                                               |
| `channels` | `object` | Configuration options the discord channels                                                                            |
| `embeds`   | `object` | Configuration options for embeds. Note that embeds aren't normally used in this project but the colors are used still |

### roles

| Key     | Type     | Description     |
| ------- | -------- | --------------- |
| `staff` | `string` | Discord role id |

### channels

| Key        | Type             | Description                                                         |
| ---------- | ---------------- | ------------------------------------------------------------------- |
| `errorLog` | `string OR null` | Discord channel id. If null, an auto-generated channel will be used |

### embeds

| Key      | Type                     | Description                   |
| -------- | ------------------------ | ----------------------------- |
| `colors` | `record<string, string>` | The default colors for embeds |

## minecraft

| Key   | Type     | Description                                    |
| ----- | -------- | ---------------------------------------------- |
| `bot` | `object` | Configuration for the minecraft bot connection |

### bot

| Key                | Type     | Description                                    |
| ------------------ | -------- | ---------------------------------------------- |
| `server`           | `string` | The Minecraft server address to connect to     |
| `port`             | `number` | The Minecraft server port to connect to        |
| `version`          | `string` | The Minecraft version                          |
| `accountsLocation` | `string` | The file path to Minecraft account credentials |

## logger

| Key                      | Type      | Description                                         |
| ------------------------ | --------- | --------------------------------------------------- |
| `saveToFiles`            | `boolean` | Whether log output should be written to files       |
| `location`               | `string`  | The location of where these files should be saved   |
| `warnForDisabledChannel` | `boolean` | Whether the channel disabled warning should be sent |

## other

| Key             | Type     | Description                                    |
| --------------- | -------- | ---------------------------------------------- |
| `configBackups` | `object` | Configuration options for config backup system |
| `sqlitedb`      | `string` | Path to the sqlite database                    |

### configBackups

| Key        | Type      | Description                                       |
| ---------- | --------- | ------------------------------------------------- |
| `enabled`  | `boolean` | Should config backups be made                     |
| `location` | `string`  | The location of where these files should be saved |

---

This document is [auto generated](/scripts/docs/Configuration.ts) and was last updated on
`Tue, 01 Dec 2026 08:32:57 GMT` (`1796113977339`)

To update this document please run `pnpm docgen` or contact a maintainer and ask them to update it.

---

Feel free to reach out to the maintainers directly on Discord.
[@amber.rip](https://discord.com/users/1276524855445164098)
