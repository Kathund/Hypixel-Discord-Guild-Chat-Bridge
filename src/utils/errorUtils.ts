import HypixelDiscordGuildChatBridgeError from '../private/error.ts';
import { DiscordjsError } from 'discord.js';
import { ErrorEmbed } from '../discord/private/EmbedHelper.ts';
import type BasicInteractionMetadata from '../discord/private/interactions/basic/BasicInteractionMetadata.ts';
import type DiscordCommandMetadata from '../discord/private/interactions/commands/DiscordCommandMetadata.ts';
import type { EmbedHelperField } from '../types/discord.ts';
import type { ValidErrors } from '../types/application.ts';

export function getErrorString(error: Error): string {
  const message = error.toString();
  const stack = error.stack
    ?.replaceAll(message, '')
    .replaceAll('HypixelDiscordGuildChatBridgeError:', '\nHypixelDiscordGuildChatBridgeError:');
  return [message, stack, error.cause ? `Cause: ${String(error.cause)}` : undefined].filter(Boolean).join('');
}

export function getErrorTypeName(error: ValidErrors): string {
  if (error instanceof HypixelDiscordGuildChatBridgeError) return 'HypixelDiscordGuildChatBridgeError';
  else if (error instanceof DiscordjsError) return 'DiscordJsError';
  return 'Generic Error';
}

export function getCleanErrorEmbed(
  error: ValidErrors,
  metadata: BasicInteractionMetadata | DiscordCommandMetadata | null = null
) {
  const embed = new ErrorEmbed();
  if (!(error instanceof HypixelDiscordGuildChatBridgeError)) {
    return embed.setDescription('This error has been reported to the devs. Please try again later.');
  }
  embed.setDescription(`\`\`\`${error.message}\`\`\``);
  if (metadata?.cleanErrorTitle) {
    embed.setTitle(`Unable to ${metadata.cleanErrorTitle}`).setDescription(error.message).setAuthor(null);
  }
  return embed;
}

export function getFullErrorEmbed(error: ValidErrors, extraData: EmbedHelperField[] = []): ErrorEmbed {
  const errorStack = error instanceof Error ? (error.stack ?? error.message) : String(error ?? 'Unknown');
  return new ErrorEmbed()
    .setDescription(`\`\`\`${errorStack}\`\`\``)
    .setFields(...[{ name: 'Error Type', value: getErrorTypeName(error) }, ...extraData]);
}

export function toError(error: unknown): Error {
  if (error instanceof Error) return error;
  return new Error(typeof error === 'string' ? error : JSON.stringify(error));
}

export function getErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}
