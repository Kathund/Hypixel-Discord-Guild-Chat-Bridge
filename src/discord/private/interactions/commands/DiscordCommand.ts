import BasicInteractionData from '../basic/BasicInteractionData.ts';
import {
  type AutocompleteOption,
  type DiscordManagerWithClient,
  InteractionResponse,
  type InteractionWithGuild
} from 'Hypixel-Discord-Guild-Chat-Bridge/Types';
import { getReason } from 'Hypixel-Discord-Guild-Chat-Bridge/Utils';
import type DiscordCommandMetadata from './DiscordCommandMetadata.ts';
import type DiscordManager from '../../../DiscordManager.ts';
import type { AutocompleteInteraction, ChatInputCommandInteraction } from 'discord.js';

abstract class DiscordCommand<Manager extends DiscordManager = DiscordManagerWithClient> extends BasicInteractionData<
  ChatInputCommandInteraction,
  Manager,
  DiscordCommandMetadata
> {
  shouldEphemeral(interaction: ChatInputCommandInteraction): boolean {
    return (
      interaction.options.getBoolean('hidden-response') ?? this.metadata.response === InteractionResponse.Ephemeral
    );
  }

  protected getReason(interaction: ChatInputCommandInteraction, required: boolean = false) {
    return getReason(interaction.options.getString('reason', required));
  }

  // eslint-disable-next-line require-await
  async autocomplete(interaction: InteractionWithGuild<AutocompleteInteraction>): Promise<AutocompleteOption[]> {
    const focusedOption = interaction.options.getFocused(true);

    switch (focusedOption.name) {
      case 'plugin-id':
        return this.discord.application.pluginManager.plugins.map((plugin) => ({
          name: plugin.metadata.name,
          value: plugin.metadata.id
        }));
      default:
        return [{ name: 'No Values Found', value: 'UNKNOWN' }];
    }
  }
}

export default DiscordCommand;
