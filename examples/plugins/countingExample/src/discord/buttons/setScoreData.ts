import {
  BasicInteractionMetadata,
  DiscordButton,
  PatchedLabelBuilder,
  PatchedModalBuilder,
  PatchedTextInputBuilder
} from 'Hypixel-Discord-Guild-Chat-Bridge/Discord';
import { type ButtonInteraction, ComponentType, type Message, TextInputStyle } from 'discord.js';
import {
  type DiscordManagerWithClient,
  InteractionResponse,
  type InteractionWithGuild,
  type WithPlugin
} from 'Hypixel-Discord-Guild-Chat-Bridge/Types';
import type CountingExamplePlugin from '../../../index.ts';
import type { ScoreData } from '../../types/score.ts';

class SetScoreDataButton extends DiscordButton<WithPlugin<DiscordManagerWithClient, CountingExamplePlugin>> {
  override readonly metadata = new BasicInteractionMetadata('setScoreData').setResponse(InteractionResponse.None);

  getScoreDataFromMessage(message: Message): ScoreData {
    const row = message.components[0];
    if (!row || row.type !== ComponentType.ActionRow) return { currentScore: 0, changeAmount: 1 };
    const button = row.components
      .filter((element) => element.type === ComponentType.Button)
      .filter((element) => element.customId !== null && element.customId.startsWith('setScoreData:'))[0];
    if (!button || button.customId === null) return { currentScore: 0, changeAmount: 1 };
    const args = this.getArgs(button.customId);
    if (args.length !== 2) return { currentScore: 0, changeAmount: 1 };
    return { currentScore: Number(args[0] ?? '0'), changeAmount: Number(args[1] ?? '1') };
  }

  override async execute(interaction: InteractionWithGuild<ButtonInteraction>) {
    const { currentScore, changeAmount } = this.getScoreDataFromMessage(interaction.message);
    await interaction.showModal(
      new PatchedModalBuilder()
        .setTitle('Modifying Current Score Data')
        .setCustomId('setScoreData')
        .addLabelComponents(
          new PatchedLabelBuilder()
            .setLabel('Current Score')
            .setTextInputComponent(
              new PatchedTextInputBuilder()
                .setCustomId('currentScore')
                .setValue(currentScore.toString())
                .setRequired(true)
            ),
          new PatchedLabelBuilder()
            .setLabel('Change Amount')
            .setTextInputComponent(
              new PatchedTextInputBuilder()
                .setCustomId('changeAmount')
                .setValue(changeAmount.toString())
                .setRequired(true)
                .setStyle(TextInputStyle.Short)
            )
        )
    );
  }
}

export default SetScoreDataButton;
