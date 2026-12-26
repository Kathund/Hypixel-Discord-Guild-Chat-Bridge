import { ChatInputCommandInteraction, MessageFlags } from 'discord.js';
import { CreditsComponent } from '../components.ts';
import { DiscordCommand, DiscordCommandMetadata } from 'Hypixel-Discord-Guild-Chat-Bridge/Discord';
import {
  type DiscordManagerWithClient,
  type InteractionWithGuild,
  type WithPlugin
} from 'Hypixel-Discord-Guild-Chat-Bridge/Types';
import type GeneralPlugin from '../../../index.ts';

class CreditsCommand extends DiscordCommand<WithPlugin<DiscordManagerWithClient, GeneralPlugin>> {
  override readonly metadata = new DiscordCommandMetadata()
    .setName('credits')
    .setDescription('Shows the credits of the people who make this possible');

  override async execute(interaction: InteractionWithGuild<ChatInputCommandInteraction>) {
    await interaction.followUp({
      components: CreditsComponent(interaction.user.id),
      flags: MessageFlags.IsComponentsV2,
      allowedMentions: { parse: [] }
    });
  }
}

export default CreditsCommand;
