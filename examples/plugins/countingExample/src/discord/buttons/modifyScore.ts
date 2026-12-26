import { ActionRowBuilder, type ButtonInteraction } from 'discord.js';
import {
  BasicInteractionMetadata,
  DiscordButton,
  PatchedButtonBuilder
} from 'Hypixel-Discord-Guild-Chat-Bridge/Discord';
import {
  type DiscordManagerWithClient,
  InteractionResponse,
  type InteractionWithGuild,
  type WithPlugin
} from 'Hypixel-Discord-Guild-Chat-Bridge/Types';
import { HypixelDiscordGuildChatBridgeError } from 'Hypixel-Discord-Guild-Chat-Bridge/Core';
import { getScoreButtons } from '../../utils/scoreUtils.ts';
import type CountingExamplePlugin from '../../../index.ts';
import type SetScoreDataButton from './setScoreData.ts';

class ModifyScoreButton extends DiscordButton<WithPlugin<DiscordManagerWithClient, CountingExamplePlugin>> {
  override readonly metadata = new BasicInteractionMetadata('modifyScore').setResponse(InteractionResponse.Update);

  override async execute(interaction: InteractionWithGuild<ButtonInteraction>) {
    const [type] = this.getArgs(interaction);
    const scoreDataButtton = this.discord.buttonHandler.getElement<SetScoreDataButton>('setScoreData');
    let { currentScore, changeAmount } = scoreDataButtton?.getScoreDataFromMessage(interaction.message) ?? {
      currentScore: 0,
      changeAmount: 1
    };
    if (type === 'decrement') currentScore = currentScore - changeAmount;
    else if (type === 'increment') currentScore = currentScore + changeAmount;
    else throw new HypixelDiscordGuildChatBridgeError('Invalid score change type');
    await interaction.editReply({
      components: [
        new ActionRowBuilder<PatchedButtonBuilder>().setComponents(getScoreButtons({ currentScore, changeAmount }))
      ]
    });
  }
}

export default ModifyScoreButton;
