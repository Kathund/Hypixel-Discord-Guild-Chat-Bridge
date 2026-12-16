import { ActionRowBuilder, type ButtonBuilder, type ChatInputCommandInteraction } from 'discord.js';
import {
  DiscordCommand,
  DiscordCommandMetadata,
  type DiscordManagerWithClient,
  type InteractionWithGuild,
  type WithPlugin
} from 'Hypixel-Discord-Guild-Chat-Bridge/PluginAPI';
import { getScoreButtons } from '../../utils/scoreUtils.ts';
import type CountingExamplePlugin from '../../../index.ts';

class CounterCommand extends DiscordCommand<WithPlugin<DiscordManagerWithClient, CountingExamplePlugin>> {
  override readonly metadata = new DiscordCommandMetadata()
    .setName('counter')
    .setDescription('Create an interactive counter with increment and decrement buttons')
    .addNumberOption((option) => option.setName('starting-score').setDescription('The value the counter starts at'))
    .addNumberOption((option) =>
      option.setName('change-amount').setDescription('The amount added or subtracted by each button')
    );

  override async execute(interaction: InteractionWithGuild<ChatInputCommandInteraction>) {
    const currentScore = interaction.options.getNumber('starting-score') ?? 0;
    const changeAmount = interaction.options.getNumber('change-amount') ?? 1;
    await interaction.followUp({
      components: [new ActionRowBuilder<ButtonBuilder>().setComponents(getScoreButtons({ currentScore, changeAmount }))]
    });
  }
}

export default CounterCommand;
