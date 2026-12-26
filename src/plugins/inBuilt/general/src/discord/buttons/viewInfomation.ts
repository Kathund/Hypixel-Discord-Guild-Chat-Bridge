import { BasicInteractionMetadata, DiscordButton } from 'Hypixel-Discord-Guild-Chat-Bridge/Discord';
import {
  type ButtonInteraction,
  type InteractionReplyOptions,
  type MessageEditOptions,
  MessageFlags
} from 'discord.js';
import {
  type DiscordManagerWithClient,
  InteractionResponse,
  type InteractionWithGuild,
  type WithPlugin
} from 'Hypixel-Discord-Guild-Chat-Bridge/Types';
import { InformationComponent } from '../components.ts';
import type GeneralPlugin from '../../../index.ts';

class ViewInformationButton extends DiscordButton<WithPlugin<DiscordManagerWithClient, GeneralPlugin>> {
  override readonly metadata = new BasicInteractionMetadata('viewInformation')
    .setResponse(InteractionResponse.None)
    .setFetchGuildMember(false);

  override async execute(interaction: InteractionWithGuild<ButtonInteraction>) {
    const [ownerId] = this.getArgs(interaction);
    const message: MessageEditOptions & InteractionReplyOptions = {
      components: InformationComponent(interaction.user.id),
      flags: MessageFlags.IsComponentsV2 | MessageFlags.Ephemeral,
      allowedMentions: { parse: [] }
    };
    if (ownerId === interaction.user.id) await interaction.update(message);
    else await interaction.reply(message);
  }
}

export default ViewInformationButton;
