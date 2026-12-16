import BasicInteractionData from './basic/BasicInteractionData.ts';
import HypixelDiscordGuildChatBridgeError from '../../../private/error.ts';
import { type DatabaseItem, isDatabaseItemName } from '../../../types/database.ts';
import type BaseParsedDatabaseItem from '../../../database/private/BaseParsedDatabaseItem.ts';
import type DiscordManager from '../../DiscordManager.ts';
import type { ButtonInteraction } from 'discord.js';
import type { DiscordManagerWithClient } from '../../../types/discord.ts';

abstract class DiscordButton<Manager extends DiscordManager = DiscordManagerWithClient> extends BasicInteractionData<
  ButtonInteraction,
  Manager
> {
  protected getDatabaseData(interaction: ButtonInteraction): BaseParsedDatabaseItem<DatabaseItem> {
    const [type, id] = this.getArgs(interaction);
    if (type === undefined) throw new HypixelDiscordGuildChatBridgeError('Invalid Refresh Data type');
    if (!isDatabaseItemName(type)) throw new HypixelDiscordGuildChatBridgeError('Invalid Refresh Data type');
    if (id === undefined) throw new HypixelDiscordGuildChatBridgeError(`Could not find this ${type}?`);
    let data: BaseParsedDatabaseItem<DatabaseItem> | undefined;
    if (type === 'plugin') data = this.discord.application.database.getPlugin(id);
    if (!data) throw new HypixelDiscordGuildChatBridgeError(`Could not find this ${type} data`);
    return data;
  }
}

export default DiscordButton;
