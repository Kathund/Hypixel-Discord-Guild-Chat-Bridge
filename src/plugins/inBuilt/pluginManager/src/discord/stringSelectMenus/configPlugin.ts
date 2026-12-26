import {
  BasicInteractionMetadata,
  DiscordStringSelectMenu,
  PatchedChannelSelectMenuBuilder,
  PatchedLabelBuilder,
  PatchedModalBuilder,
  PatchedTextInputBuilder,
  PatchedUserSelectMenuBuilder
} from 'Hypixel-Discord-Guild-Chat-Bridge/Discord';
import { CheckboxBuilder, type StringSelectMenuInteraction } from 'discord.js';
import {
  type DiscordManagerWithClient,
  InteractionResponse,
  type InteractionWithGuild,
  PluginConfigValueType,
  type WithPlugin
} from 'Hypixel-Discord-Guild-Chat-Bridge/Types';
import { HypixelDiscordGuildChatBridgeError } from 'Hypixel-Discord-Guild-Chat-Bridge/Core';
import { titleCaseFromCamel } from 'Hypixel-Discord-Guild-Chat-Bridge/Utils';
import type PluginManagerPlugin from '../../../index.ts';

class ConfigPluginSelect extends DiscordStringSelectMenu<WithPlugin<DiscordManagerWithClient, PluginManagerPlugin>> {
  override readonly metadata = new BasicInteractionMetadata('configPlugin')
    .setResponse(InteractionResponse.None)
    .setFetchGuildMember(false);

  override async execute(interaction: InteractionWithGuild<StringSelectMenuInteraction>) {
    const value = interaction.values[0];
    if (!value) throw new HypixelDiscordGuildChatBridgeError('Missing value? What');
    const [id] = this.getArgs(interaction);
    if (id === undefined) throw new HypixelDiscordGuildChatBridgeError('Could not find this plugin?');
    const plugin = this.discord.application.database.getPlugin(id);
    if (!plugin) throw new HypixelDiscordGuildChatBridgeError('Could not find this plugin?');
    if (!plugin.enabled) throw new HypixelDiscordGuildChatBridgeError('This plugin is disabled');
    const configOptions = plugin.plugin.metadata.config ?? [];
    if (configOptions.length === 0) throw new HypixelDiscordGuildChatBridgeError('This plugin has no config options');

    const configValue = configOptions.find((option) => option.name === value);
    if (!configValue) throw new HypixelDiscordGuildChatBridgeError('Could not find this config value');
    const configDefault = plugin.getConfigValue(configValue);
    const label = new PatchedLabelBuilder().setLabel(titleCaseFromCamel(value));
    if (configValue.description) label.setDescription(configValue.description);
    switch (configValue.type) {
      case PluginConfigValueType.String:
        label.setTextInputComponent(
          new PatchedTextInputBuilder()
            .setCustomId('value')
            .setRequired(configValue.required)
            .setMinLength(configValue.minLength ?? undefined)
            .setMaxLength(configValue.maxLength ?? undefined)
            .setValue(typeof configDefault === 'string' ? configDefault : undefined)
        );
        break;
      case PluginConfigValueType.Boolean:
        label.setCheckboxComponent(
          new CheckboxBuilder()
            .setCustomId('value')
            .setDefault(typeof configDefault === 'boolean' ? configDefault : false)
        );
        break;
      case PluginConfigValueType.DiscordChannel:
        label.setChannelSelectMenuComponent(
          new PatchedChannelSelectMenuBuilder()
            .setCustomId('value')
            .setRequired(configValue.required)
            .setMinValues(configValue.minValues ?? undefined)
            .setMaxValues(configValue.maxValues ?? undefined)
            .setDefaultChannels(typeof configDefault === 'string' ? [configDefault] : [])
        );
        break;
      case PluginConfigValueType.DiscordUser:
        label.setUserSelectMenuComponent(
          new PatchedUserSelectMenuBuilder()
            .setCustomId('value')
            .setRequired(configValue.required)
            .setMinValues(configValue.minValues ?? undefined)
            .setMaxValues(configValue.maxValues ?? undefined)
            .setDefaultUsers(typeof configDefault === 'string' ? [configDefault] : [])
        );
        break;
      default:
        throw new HypixelDiscordGuildChatBridgeError('Invalid config value type');
    }

    await interaction.showModal(
      new PatchedModalBuilder()
        .setTitle(`Changing ${titleCaseFromCamel(value)}`)
        .setCustomId(`configPlugin:${plugin.id}:${value}`)
        .addLabelComponents(label)
    );
  }
}

export default ConfigPluginSelect;
