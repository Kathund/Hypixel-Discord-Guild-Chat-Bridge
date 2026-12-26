import { ActionRowBuilder, type ModalMessageModalSubmitInteraction } from 'discord.js';
import {
  BasicInteractionMetadata,
  DiscordModal,
  type PatchedButtonBuilder
} from 'Hypixel-Discord-Guild-Chat-Bridge/Discord';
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
      components: [
        new ActionRowBuilder<PatchedButtonBuilder>().setComponents(getScoreButtons({ currentScore, changeAmount }))
      ]
    });
  }
}

export default SetScoreDataModal;
