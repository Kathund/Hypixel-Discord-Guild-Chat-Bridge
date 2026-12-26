import { BasicInteractionMetadata, DiscordButton, SuccessEmbed } from 'Hypixel-Discord-Guild-Chat-Bridge/Discord';
import { type ButtonInteraction, MessageFlags } from 'discord.js';
import {
  type DiscordManagerWithClient,
  InteractionResponse,
  type InteractionWithGuild,
  type WithPlugin
} from 'Hypixel-Discord-Guild-Chat-Bridge/Types';
import { HypixelDiscordGuildChatBridgeError } from 'Hypixel-Discord-Guild-Chat-Bridge/Core';
import type PluginManagerPlugin from '../../../index.ts';

class EnablePluginButton extends DiscordButton<WithPlugin<DiscordManagerWithClient, PluginManagerPlugin>> {
  override readonly metadata = new BasicInteractionMetadata('enablePlugin')
    .setResponse(InteractionResponse.Update)
    .setFetchGuildMember(false);

  override async execute(interaction: InteractionWithGuild<ButtonInteraction>) {
    const [pluginId] = this.getArgs(interaction);
    if (pluginId === undefined) throw new HypixelDiscordGuildChatBridgeError('Could not find this plugin?');
    const plugin = this.discord.application.database.getPlugin(pluginId);
    if (!plugin) throw new HypixelDiscordGuildChatBridgeError('Could not find this plugin?');
    if (plugin.enabled) throw new HypixelDiscordGuildChatBridgeError('This plugin is already enabled');
    await this.discord.application.pluginManager.enablePlugin(plugin.id);
    await interaction.editReply(this.discord.application.database.getPlugin(pluginId).toMessageData());
    await interaction.followUp({
      embeds: [new SuccessEmbed().setDescription(`Successfully **Enabled** the ${plugin.plugin.metadata.name} plugin`)],
      flags: MessageFlags.Ephemeral
    });
  }
}

export default EnablePluginButton;
