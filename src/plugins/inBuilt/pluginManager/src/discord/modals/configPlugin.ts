import { BasicInteractionMetadata, DiscordModal } from 'Hypixel-Discord-Guild-Chat-Bridge/Discord';
import { CreatePluginConfigComponents } from '../components.ts';
import {
  type DiscordManagerWithClient,
  InteractionResponse,
  type InteractionWithGuild,
  PluginConfigValueType,
  type WithPlugin
} from 'Hypixel-Discord-Guild-Chat-Bridge/Types';
import { HypixelDiscordGuildChatBridgeError } from 'Hypixel-Discord-Guild-Chat-Bridge/Core';
import { MessageFlags, type ModalSubmitInteraction } from 'discord.js';
import type PluginManagerPlugin from '../../../index.ts';

class ConfigPluginModal extends DiscordModal<WithPlugin<DiscordManagerWithClient, PluginManagerPlugin>> {
  override readonly metadata = new BasicInteractionMetadata('configPlugin')
    .setResponse(InteractionResponse.Update)
    .setFetchGuildMember(false);

  override async execute(interaction: InteractionWithGuild<ModalSubmitInteraction>) {
    const [id, configKey] = this.getArgs(interaction);
    if (!id || !configKey) throw new HypixelDiscordGuildChatBridgeError('Could not find this plugin config value');

    const plugin = this.discord.application.database.getPlugin(id);
    if (!plugin) throw new HypixelDiscordGuildChatBridgeError('Could not find this plugin');
    if (!plugin.enabled) throw new HypixelDiscordGuildChatBridgeError('This plugin is disabled');

    const configValue = plugin.plugin.metadata.config?.find((option) => option.name === configKey);
    if (!configValue) throw new HypixelDiscordGuildChatBridgeError('Could not find this config value');

    switch (configValue.type) {
      case PluginConfigValueType.String: {
        const value = configValue.required
          ? this.getTextInputValue(interaction, 'value', true)
          : this.getTextInputValue(interaction, 'value', false);

        this.discord.application.database.updatePluginConfigValue({ id, configKey, type: configValue.type, value });
        break;
      }
      case PluginConfigValueType.Boolean: {
        const currentValue = plugin.getConfigValue(configValue);
        const value = this.getCheckbox(interaction, 'value', typeof currentValue === 'boolean' ? currentValue : false);
        this.discord.application.database.updatePluginConfigValue({ id, configKey, type: configValue.type, value });
        break;
      }
      case PluginConfigValueType.DiscordChannel: {
        const value = configValue.required
          ? this.getSelectedChannel(interaction, 'value', true)
          : this.getSelectedChannel(interaction, 'value', false);
        this.discord.application.database.updatePluginConfigValue({ id, configKey, type: configValue.type, value });
        break;
      }
      case PluginConfigValueType.DiscordUser: {
        const value = configValue.required
          ? this.getSelectedUser(interaction, 'value', true)
          : this.getSelectedUser(interaction, 'value', false);
        this.discord.application.database.updatePluginConfigValue({ id, configKey, type: configValue.type, value });
        break;
      }
      default:
        throw new HypixelDiscordGuildChatBridgeError('Invalid config value type');
    }

    await interaction.editReply({
      components: CreatePluginConfigComponents(plugin),
      flags: MessageFlags.IsComponentsV2,
      allowedMentions: { parse: [] }
    });
  }
}

export default ConfigPluginModal;
