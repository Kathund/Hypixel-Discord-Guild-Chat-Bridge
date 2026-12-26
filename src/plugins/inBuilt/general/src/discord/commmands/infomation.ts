import { ChatInputCommandInteraction, MessageFlags } from 'discord.js';
import { DiscordCommand, DiscordCommandMetadata } from 'Hypixel-Discord-Guild-Chat-Bridge/Discord';
import {
  type DiscordManagerWithClient,
  type InteractionWithGuild,
  type WithPlugin
} from 'Hypixel-Discord-Guild-Chat-Bridge/Types';
import { InformationComponent } from '../components.ts';
import type GeneralPlugin from '../../../index.ts';

class InformationCommand extends DiscordCommand<WithPlugin<DiscordManagerWithClient, GeneralPlugin>> {
  override readonly metadata = new DiscordCommandMetadata()
    .setName('information')
    .setDescription('Shows information about the bot.');

  override async execute(interaction: InteractionWithGuild<ChatInputCommandInteraction>) {
    await interaction.followUp({
      components: InformationComponent(interaction.user.id),
      flags: MessageFlags.IsComponentsV2,
      allowedMentions: { parse: [] }
    });
  }
}

export default InformationCommand;
