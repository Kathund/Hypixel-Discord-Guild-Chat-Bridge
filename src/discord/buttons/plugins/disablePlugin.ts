import BasicInteractionMetadata from '../../private/interactions/basic/BasicInteractionMetadata.ts';
import DiscordButton from '../../private/interactions/DiscordButton.ts';
import { type ButtonInteraction, MessageFlags } from 'discord.js';
import { HypixelDiscordGuildChatBridgeError } from 'Hypixel-Discord-Guild-Chat-Bridge/Core';
import { InteractionResponse, type InteractionWithGuild } from 'Hypixel-Discord-Guild-Chat-Bridge/Types';
import { SuccessEmbed } from '../../private/ComponentHelper.ts';

class DisablePluginButton extends DiscordButton {
  override readonly metadata = new BasicInteractionMetadata('disablePlugin')
    .setResponse(InteractionResponse.Update)
    .setFetchGuildMember(false);

  override async execute(interaction: InteractionWithGuild<ButtonInteraction>) {
    const [pluginId] = this.getArgs(interaction);
    if (pluginId === undefined) throw new HypixelDiscordGuildChatBridgeError('Could not find this plugin?');
    const plugin = this.discord.application.database.getPlugin(pluginId);
    if (!plugin) throw new HypixelDiscordGuildChatBridgeError('Could not find this plugin?');
    if (!plugin.enabled) throw new HypixelDiscordGuildChatBridgeError('This plugin is already disabled');
    const disabled = await this.discord.application.pluginManager.disablePlugin(plugin.id);
    if (!disabled) throw new HypixelDiscordGuildChatBridgeError('This plugin cannot be disabled');
    await interaction.editReply(this.discord.application.database.getPlugin(pluginId).toMessageData());
    await interaction.followUp({
      embeds: [
        new SuccessEmbed().setDescription(`Successfully **Disabled** the ${plugin.plugin.metadata.name} plugin`)
      ],
      flags: MessageFlags.Ephemeral
    });
  }
}

export default DisablePluginButton;
