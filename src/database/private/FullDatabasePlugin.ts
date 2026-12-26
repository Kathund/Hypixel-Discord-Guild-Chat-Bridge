import BaseParsedDatabaseItem from './BaseParsedDatabaseItem.ts';
import { ActionRowBuilder, type BaseMessageOptions, ButtonStyle } from 'discord.js';
import { HypixelDiscordGuildChatBridgeError } from 'Hypixel-Discord-Guild-Chat-Bridge/Core';
import { PatchedButtonBuilder, type PatchedEmbedBuilder } from 'Hypixel-Discord-Guild-Chat-Bridge/Discord';
import type DatabaseManager from '../DatabaseManager.ts';
import type { BasePlugin } from 'Hypixel-Discord-Guild-Chat-Bridge/Plugins';
import type { DatabasePlugin, PluginConfigOptionJSON } from 'Hypixel-Discord-Guild-Chat-Bridge/Types';

class FullDatabasePlugin<PluginType extends BasePlugin<PluginType>> extends BaseParsedDatabaseItem<DatabasePlugin> {
  readonly #enabled: DatabasePlugin['enabled'];
  constructor(data: DatabasePlugin, manager: DatabaseManager) {
    super(data, manager);
    this.#enabled = data.enabled;
  }

  get enabled(): boolean {
    return Boolean(this.#enabled);
  }

  get plugin(): PluginType {
    const pluginData = this.manager.application.pluginManager.getPlugin<PluginType>(this.id);
    if (!pluginData) throw new HypixelDiscordGuildChatBridgeError('Invalid database plugin entry?');
    return pluginData;
  }

  override toEmbed(): PatchedEmbedBuilder {
    const embed = super
      .toEmbed()
      .setTitle('Showing Plugin Data')
      .addFields({ name: 'Plugin Name', value: this.plugin.metadata.name, format: 'Small Block' });
    if (this.plugin.metadata.description) {
      embed.addFields({ name: 'Plugin Description', value: this.plugin.metadata.description, format: 'Block' });
    }
    embed.addFields({ name: 'Plugin Author', value: this.plugin.metadata.humanAuthorName });
    return embed;
  }

  override toMessageData(): BaseMessageOptions {
    const buttons: PatchedButtonBuilder[] = [
      new PatchedButtonBuilder()
        .setLabel(`${this.enabled ? 'Disable' : 'Enable'} Plugin`)
        .setStyle(this.enabled ? ButtonStyle.Danger : ButtonStyle.Success)
        .setCustomId(`${this.enabled ? 'disable' : 'enable'}Plugin:${this.id}`)
        .setDisabled(this.enabled && !this.plugin.metadata.canBeDisabled),
      new PatchedButtonBuilder()
        .setLabel('Configure Plugin')
        .setStyle(ButtonStyle.Danger)
        .setCustomId(`configPlugin:${this.id}`)
        .setDisabled(!this.enabled || this.plugin.metadata.config === null)
    ];

    if (this.plugin.metadata.link) {
      buttons.push(
        new PatchedButtonBuilder()
          .setLabel('Plugin Source Code')
          .setURL(this.plugin.metadata.link)
          .setStyle(ButtonStyle.Link)
      );
    }
    return {
      embeds: [this.toEmbed()],
      components: [
        new ActionRowBuilder<PatchedButtonBuilder>().addComponents(buttons),
        this.getGeneralButtonsRow('plugin')
      ]
    };
  }

  getConfigValue(option: PluginConfigOptionJSON): string | boolean | undefined {
    return this.manager.getPluginConfigValue(this.id, option);
  }

  override toJSON(): DatabasePlugin {
    return { id: this.id, lastUpdated: this.lastUpdated, enabled: this.#enabled };
  }
}

export default FullDatabasePlugin;
