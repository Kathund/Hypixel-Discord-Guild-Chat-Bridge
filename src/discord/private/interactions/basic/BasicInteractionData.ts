import BasicInteractionMetadata from './BasicInteractionMetadata.ts';
import HypixelDiscordGuildChatBridgeError from '../../../../private/error.ts';
import type { BaseInteraction } from 'discord.js';
import type { CustomIdInteraction, DiscordManagerWithClient, InteractionWithGuild } from '../../../../types/discord.ts';

abstract class BasicInteractionData<
  Interaction extends BaseInteraction,
  Metadata extends object = BasicInteractionMetadata
> {
  abstract readonly metadata: Metadata;
  constructor(protected readonly discord: DiscordManagerWithClient) {}

  protected getRawId(interaction: CustomIdInteraction): string {
    if (!(this.metadata instanceof BasicInteractionMetadata)) {
      throw new HypixelDiscordGuildChatBridgeError('Unsupported interaction data');
    }
    const split = interaction.customId.split(':');
    const id = split[0];
    if (!id) throw new HypixelDiscordGuildChatBridgeError('Could not get the args of this interaction');
    if (!this.metadata.ids.includes(id)) {
      throw new HypixelDiscordGuildChatBridgeError('Could not get the args of this interaction');
    }
    return id;
  }

  protected getArgs(interaction: CustomIdInteraction): string[] {
    if (!(this.metadata instanceof BasicInteractionMetadata)) {
      throw new HypixelDiscordGuildChatBridgeError('Unsupported interaction data');
    }
    const split = interaction.customId.split(':');
    const id = split[0];
    if (!id) throw new HypixelDiscordGuildChatBridgeError('Could not get the args of this interaction');
    if (!this.metadata.ids.includes(id)) {
      throw new HypixelDiscordGuildChatBridgeError('Could not get the args of this interaction');
    }
    return split.slice(1);
  }

  abstract execute(interaction: InteractionWithGuild<Interaction>): Promise<any>;
}

export default BasicInteractionData;
