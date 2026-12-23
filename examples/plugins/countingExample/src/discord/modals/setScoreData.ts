import { ActionRowBuilder, ButtonBuilder, type ModalMessageModalSubmitInteraction } from 'discord.js';
import { BasicInteractionMetadata, DiscordModal } from 'Hypixel-Discord-Guild-Chat-Bridge/PluginAPI';
import {
  type DiscordManagerWithClient,
  InteractionResponse,
  type InteractionWithGuild,
  type WithPlugin
} from 'Hypixel-Discord-Guild-Chat-Bridge/Types';
import { getScoreButtons } from '../../utils/scoreUtils.ts';
import type CountingExamplePlugin from '../../../index.ts';

class SetScoreDataModal extends DiscordModal<WithPlugin<DiscordManagerWithClient, CountingExamplePlugin>> {
  override readonly metadata = new BasicInteractionMetadata('setScoreData').setResponse(InteractionResponse.Update);

  override async execute(interaction: InteractionWithGuild<ModalMessageModalSubmitInteraction>) {
    const currentScore = this.getNumberTextInputValue(interaction, 'currentScore', true);
    const changeAmount = this.getNumberTextInputValue(interaction, 'changeAmount', true);
    await interaction.editReply({
      components: [new ActionRowBuilder<ButtonBuilder>().setComponents(getScoreButtons({ currentScore, changeAmount }))]
    });
  }
}

export default SetScoreDataModal;
