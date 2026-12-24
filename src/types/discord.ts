import type {
  APIEmbedField,
  AutocompleteInteraction,
  BaseInteraction,
  ButtonInteraction,
  ChatInputCommandInteraction,
  Client,
  ColorResolvable,
  ContextMenuCommandInteraction,
  EmbedAuthorOptions,
  Guild,
  GuildMember,
  MessageContextMenuCommandInteraction,
  ModalMessageModalSubmitInteraction,
  ModalSubmitInteraction,
  PartialUser,
  Role,
  StringSelectMenuInteraction,
  TextBasedChannel,
  User,
  UserContextMenuCommandInteraction,
  UserSelectMenuInteraction
} from 'discord.js';
import type { ConfigDiscordEmbedsColors, DevData, DevName } from 'Hypixel-Discord-Guild-Chat-Bridge/Types';
import type { DiscordManager } from 'Hypixel-Discord-Guild-Chat-Bridge/Discord';
import type { EmbedStyles } from 'Hypixel-Discord-Guild-Chat-Bridge/Core';

declare module 'discord.js' {
  export interface Client {
    discordManager: DiscordManager;
  }
}

export enum InteractionFlag {
  PlaceholderFlag
}

export enum InteractionPermission {
  Owner,
  Admin,
  Staff,
  Anyone
}

export enum InteractionResponse {
  Public,
  Ephemeral,
  None,
  Update
}

export type DiscordManagerWithClient = DiscordManager & { client: Client<true> };
export type DiscordManagerWithGuild = DiscordManagerWithClient & { guild: Guild };

export interface AutocompleteOption {
  name: string;
  value?: string;
}

export interface AutocompleteOptionWithValue extends AutocompleteOption {
  value: string;
}

export interface GuildInteractionData {
  guildId: string;
  guild: Guild;
  member: GuildMember;
  channel: TextBasedChannel;
}
export type InteractionWithGuild<Interaction extends BaseInteraction> = Interaction & GuildInteractionData;

export type CommandInteraction = AutocompleteInteraction | ChatInputCommandInteraction | ContextMenuCommandInteraction;
export type CustomIdInteraction =
  | ButtonInteraction
  | ModalMessageModalSubmitInteraction
  | ModalSubmitInteraction
  | StringSelectMenuInteraction
  | UserSelectMenuInteraction;

export type InteractionTypes = CommandInteraction | CustomIdInteraction;

export type MessageAndUserContextMenuInteraction =
  MessageContextMenuCommandInteraction | UserContextMenuCommandInteraction;

export type EmbedStyleName = keyof typeof EmbedStyles;
export interface EmbedStyleData {
  title?: string;
  author?: EmbedAuthorOptions;
  description?: string;
  color?: ConfigDiscordEmbedsColors | ColorResolvable;
  footer?: DevName | DevData;
  footerMessage?: string;
  timestamp?: Date | number | 'Now';
}

export type PatchedEmbedBuilderValueFormatter =
  | 'Small Block'
  | 'Block'
  | 'Timestamp'
  | 'Boolean'
  | 'Discord User'
  | 'Discord Role'
  | 'Discord Channel'
  | 'Discord Guild'
  | 'Number'
  | 'Number Block'
  | 'Number Small Block';
export type PatchedEmbedBuilderField =
  | (APIEmbedField & { format?: 'Small Block' | 'Block' })
  | (Omit<APIEmbedField, 'value'> & {
      value: number;
      format: 'Timestamp' | 'Number' | 'Number Block' | 'Number Small Block';
    })
  | (Omit<APIEmbedField, 'value'> & { value: boolean; format: 'Boolean' })
  | (Omit<APIEmbedField, 'value'> & { value: User | string; format: 'Discord User' })
  | (Omit<APIEmbedField, 'value'> & { value: Role | string; format: 'Discord Role' })
  | (Omit<APIEmbedField, 'value'> & { value: TextBasedChannel | string; format: 'Discord Channel' })
  | (Omit<APIEmbedField, 'value'> & { value: Guild | string; format: 'Discord Guild' });

export type DiscordUser = GuildMember | User | PartialUser;
