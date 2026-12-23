import BasicInteractionData from './basic/BasicInteractionData.ts';
import type DiscordManager from '../../DiscordManager.ts';
import type { DiscordManagerWithClient } from 'Hypixel-Discord-Guild-Chat-Bridge/Types';
import type { StringSelectMenuInteraction } from 'discord.js';

abstract class DiscordStringSelectMenu<
  Manager extends DiscordManager = DiscordManagerWithClient
> extends BasicInteractionData<StringSelectMenuInteraction, Manager> {}

export default DiscordStringSelectMenu;
