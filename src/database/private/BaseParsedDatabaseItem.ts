import EmbedHelper from '../../discord/private/EmbedHelper.ts';
import HypixelDiscordGuildChatBridgeError from '../../private/error.ts';
import { ActionRowBuilder, type BaseMessageOptions, type ButtonBuilder, type GuildMember, Role } from 'discord.js';
import { CreateRefreshDataButton, CreateViewJSONButton } from '../../discord/private/ComponentHelper.ts';
import type DatabaseManager from '../DatabaseManager.ts';
import type { AutocompleteOption } from '../../types/discord.ts';
import type { BaseDatabaseItem, DatabaseItemName } from '../../types/database.ts';

abstract class BaseParsedDatabaseItem<DatabaseType> {
  readonly id: BaseDatabaseItem['id'];
  readonly lastUpdated: BaseDatabaseItem['lastUpdated'];
  constructor(
    data: BaseDatabaseItem,
    protected readonly manager: DatabaseManager
  ) {
    this.id = data.id;
    this.lastUpdated = data.lastUpdated;
  }

  protected async getGuildMember(userId: string, required?: true): Promise<GuildMember>;
  protected async getGuildMember(userId: string, required: false): Promise<GuildMember | null>;
  protected async getGuildMember(userId: string, required: boolean = true): Promise<GuildMember | null> {
    if (!this.manager.application.discord.isGuildReady()) {
      await this.manager.application.discord.loadGuild();
      throw new HypixelDiscordGuildChatBridgeError("The discord server isn't ready. Please try again later");
    }

    const user = await this.manager.application.discord.guild.members.fetch(userId).catch(() => null);
    if (!user && required) throw new HypixelDiscordGuildChatBridgeError(`Could not get the "${userId}" user`);
    return user;
  }

  protected async getRole(roleId: string, required?: true): Promise<Role>;
  protected async getRole(roleId: string, required: false): Promise<Role | null>;
  protected async getRole(roleId: string, required: boolean = true): Promise<Role | null> {
    if (!this.manager.application.discord.isGuildReady()) {
      await this.manager.application.discord.loadGuild();
      throw new HypixelDiscordGuildChatBridgeError("The discord server isn't ready. Please try again later");
    }

    const role = await this.manager.application.discord.guild.roles.fetch(roleId);
    if (!role && required) throw new HypixelDiscordGuildChatBridgeError(`Could not get the "${roleId}" role`);
    return role;
  }

  toAutocompleteOption(): AutocompleteOption | Promise<AutocompleteOption> {
    return { name: this.id, value: this.id };
  }

  toEmbed(): EmbedHelper {
    return new EmbedHelper()
      .setStyle('DataInfo')
      .addFields(
        { name: 'ID', value: this.id, format: 'Block' },
        { name: 'Last Updated', value: Math.floor(this.lastUpdated / 1000), format: 'Timestamp' }
      );
  }

  protected getGeneralButtons(type: DatabaseItemName): ButtonBuilder[] {
    return [CreateRefreshDataButton(type, this.id), CreateViewJSONButton(type, this.id)];
  }

  protected getGeneralButtonsRow(type: DatabaseItemName): ActionRowBuilder<ButtonBuilder> {
    return new ActionRowBuilder<ButtonBuilder>().setComponents(this.getGeneralButtons(type));
  }

  abstract toMessageData(): BaseMessageOptions | Promise<BaseMessageOptions>;
  abstract toJSON(): DatabaseType;
}

export default BaseParsedDatabaseItem;
