import BasicInteractionData from '../basic/BasicInteractionData.ts';
import { type AutocompleteOption, InteractionResponse, type InteractionWithGuild } from '../../../../types/discord.ts';
import { getReason } from '../../../../utils/stringUtils.ts';
import type DiscordCommandMetadata from './DiscordCommandMetadata.ts';
import type { AutocompleteInteraction, ChatInputCommandInteraction } from 'discord.js';

abstract class DiscordCommand extends BasicInteractionData<ChatInputCommandInteraction, DiscordCommandMetadata> {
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
      default:
        return [{ name: 'No Values Found', value: 'UNKNOWN' }];
    }
  }
}

export default DiscordCommand;
