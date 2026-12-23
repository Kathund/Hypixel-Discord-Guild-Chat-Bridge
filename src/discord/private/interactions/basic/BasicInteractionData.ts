import BasicInteractionMetadata from './BasicInteractionMetadata.ts';
import { HypixelDiscordGuildChatBridgeError } from 'Hypixel-Discord-Guild-Chat-Bridge/Core';
import type DiscordManager from '../../../DiscordManager.ts';
import type { BaseInteraction } from 'discord.js';
import type {
  CustomIdInteraction,
  DiscordManagerWithClient,
  InteractionWithGuild
} from 'Hypixel-Discord-Guild-Chat-Bridge/Types';

abstract class BasicInteractionData<
  Interaction extends BaseInteraction,
  Manager extends DiscordManager = DiscordManagerWithClient,
  Metadata extends object = BasicInteractionMetadata
> {
  abstract readonly metadata: Metadata;
  constructor(protected readonly discord: Manager) {}

  protected getRawId(input: CustomIdInteraction | string): string {
    if (!BasicInteractionMetadata.is(this.metadata)) {
      throw new HypixelDiscordGuildChatBridgeError('Unsupported interaction data');
    }
    const split = (typeof input === 'string' ? input : input.customId).split(':');
    const id = split[0];
    if (!id) throw new HypixelDiscordGuildChatBridgeError('Could not get the args of this interaction');
    if (!this.metadata.ids.includes(id)) {
      throw new HypixelDiscordGuildChatBridgeError('Could not get the args of this interaction');
    }
    return id;
  }

  protected getArgs(input: CustomIdInteraction | string): string[] {
    if (!BasicInteractionMetadata.is(this.metadata)) {
      throw new HypixelDiscordGuildChatBridgeError('Unsupported interaction data');
    }
    const split = (typeof input === 'string' ? input : input.customId).split(':');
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
