import { BasicInteractionMetadata, DiscordButton } from 'Hypixel-Discord-Guild-Chat-Bridge/Discord';
import { type ButtonInteraction, MessageFlags } from 'discord.js';
import { CreatePluginConfigComponents } from '../components.ts';
import {
  type DiscordManagerWithClient,
  InteractionResponse,
  type InteractionWithGuild,
  type WithPlugin
} from 'Hypixel-Discord-Guild-Chat-Bridge/Types';
import { HypixelDiscordGuildChatBridgeError } from 'Hypixel-Discord-Guild-Chat-Bridge/Core';
import type PluginManagerPlugin from '../../../index.ts';

class ConfigPluginButton extends DiscordButton<WithPlugin<DiscordManagerWithClient, PluginManagerPlugin>> {
  override readonly metadata = new BasicInteractionMetadata('configPlugin')
    .setResponse(InteractionResponse.Ephemeral)
    .setFetchGuildMember(false);

  override async execute(interaction: InteractionWithGuild<ButtonInteraction>) {
    const [id] = this.getArgs(interaction);
    if (id === undefined) throw new HypixelDiscordGuildChatBridgeError('Could not find this plugin?');
    const plugin = this.discord.application.database.getPlugin(id);
    if (!plugin) throw new HypixelDiscordGuildChatBridgeError('Could not find this plugin?');
    if (!plugin.enabled) throw new HypixelDiscordGuildChatBridgeError('This plugin is disabled');
    const configOptions = plugin.plugin.metadata.config ?? [];
    if (configOptions.length === 0) throw new HypixelDiscordGuildChatBridgeError('This plugin has no config options');

    await interaction.followUp({
      components: CreatePluginConfigComponents(plugin),
      flags: MessageFlags.IsComponentsV2,
      allowedMentions: { parse: [] }
    });
  }
}

export default ConfigPluginButton;
