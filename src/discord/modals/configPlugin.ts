import BasicInteractionMetadata from '../private/interactions/basic/BasicInteractionMetadata.ts';
import DiscordModal from '../private/interactions/DiscordModal.ts';
import { HypixelDiscordGuildChatBridgeError } from 'Hypixel-Discord-Guild-Chat-Bridge/Core';
import {
  InteractionResponse,
  type InteractionWithGuild,
  PluginConfigValueType
} from 'Hypixel-Discord-Guild-Chat-Bridge/Types';
import type { ModalSubmitInteraction } from 'discord.js';

class ConfigPluginModal extends DiscordModal {
  override readonly metadata = new BasicInteractionMetadata('configPlugin')
    .setResponse(InteractionResponse.Ephemeral)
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
        const currentValue = this.discord.application.database.getPluginConfigValue(id, configValue);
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

    await interaction.editReply({ content: `Updated \`${configKey}\`.` });
  }
}

export default ConfigPluginModal;
