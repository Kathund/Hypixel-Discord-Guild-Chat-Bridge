import BasicInteractionMetadata from '../../private/interactions/basic/BasicInteractionMetadata.ts';
import DiscordButton from '../../private/interactions/DiscordButton.ts';
import { type ButtonInteraction, MessageFlags } from 'discord.js';
import { CreatePluginConfigComponents } from '../../private/ComponentHelper.ts';
import { HypixelDiscordGuildChatBridgeError } from 'Hypixel-Discord-Guild-Chat-Bridge/Core';
import { InteractionResponse, type InteractionWithGuild } from 'Hypixel-Discord-Guild-Chat-Bridge/Types';

class ConfigPluginButton extends DiscordButton {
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
