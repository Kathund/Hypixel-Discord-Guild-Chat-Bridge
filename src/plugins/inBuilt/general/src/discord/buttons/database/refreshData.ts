import { BasicInteractionMetadata, DiscordButton } from 'Hypixel-Discord-Guild-Chat-Bridge/Discord';
import {
  type DiscordManagerWithClient,
  InteractionResponse,
  type InteractionWithGuild,
  type WithPlugin
} from 'Hypixel-Discord-Guild-Chat-Bridge/Types';
import type GeneralPlugin from '../../../../index.ts';
import type { ButtonInteraction } from 'discord.js';

class RefreshDataButton extends DiscordButton<WithPlugin<DiscordManagerWithClient, GeneralPlugin>> {
  override readonly metadata = new BasicInteractionMetadata('refreshData')
    .setResponse(InteractionResponse.Update)
    .setFetchGuildMember(false);

  override async execute(interaction: InteractionWithGuild<ButtonInteraction>) {
    await interaction.editReply(await this.getDatabaseData(interaction).toMessageData());
  }
}

export default RefreshDataButton;
