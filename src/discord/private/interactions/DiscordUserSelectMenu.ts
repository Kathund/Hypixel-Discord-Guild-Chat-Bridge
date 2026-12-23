import BasicInteractionData from './basic/BasicInteractionData.ts';
import type DiscordManager from '../../DiscordManager.ts';
import type { DiscordManagerWithClient } from 'Hypixel-Discord-Guild-Chat-Bridge/Types';
import type { UserSelectMenuInteraction } from 'discord.js';

abstract class DiscordUserSelectMenu<
  Manager extends DiscordManager = DiscordManagerWithClient
> extends BasicInteractionData<UserSelectMenuInteraction, Manager> {}

export default DiscordUserSelectMenu;
