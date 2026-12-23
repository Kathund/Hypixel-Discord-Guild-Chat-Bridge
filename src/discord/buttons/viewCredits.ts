import BasicInteractionMetadata from '../private/interactions/basic/BasicInteractionMetadata.ts';
import CreditsCommand from '../commands/credits.ts';
import DiscordButton from '../private/interactions/DiscordButton.ts';
import {
  type ButtonInteraction,
  type InteractionReplyOptions,
  type MessageEditOptions,
  MessageFlags
} from 'discord.js';
import { InteractionResponse, type InteractionWithGuild } from 'Hypixel-Discord-Guild-Chat-Bridge/Types';

class ViewCreditsButton extends DiscordButton {
  override readonly metadata = new BasicInteractionMetadata('viewCredits')
    .setResponse(InteractionResponse.None)
    .setFetchGuildMember(false);

  override async execute(interaction: InteractionWithGuild<ButtonInteraction>) {
    const [ownerId] = this.getArgs(interaction);
    const message: MessageEditOptions & InteractionReplyOptions = {
      components: CreditsCommand.CreditsComponent(interaction.user.id),
      flags: MessageFlags.IsComponentsV2 | MessageFlags.Ephemeral,
      allowedMentions: { parse: [] }
    };
    if (ownerId === interaction.user.id) await interaction.update(message);
    else await interaction.reply(message);
  }
}

export default ViewCreditsButton;
