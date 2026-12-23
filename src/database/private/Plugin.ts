import BaseParsedDatabaseItem from './BaseParsedDatabaseItem.ts';
import HypixelDiscordGuildChatBridgeError from '../../private/error.ts';
import { ActionRowBuilder, type BaseMessageOptions, ButtonBuilder, ButtonStyle } from 'discord.js';
import type BasePlugin from '../../plugins/private/BasePlugin.ts';
import type DatabaseManager from '../DatabaseManager.ts';
import type EmbedHelper from '../../discord/private/EmbedHelper.ts';
import type { DatabasePlugin } from 'Hypixel-Discord-Guild-Chat-Bridge/Types';

class Plugin<PluginType extends BasePlugin<PluginType>> extends BaseParsedDatabaseItem<DatabasePlugin> {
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

  override toEmbed(): EmbedHelper {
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
    const buttons: ButtonBuilder[] = [
      new ButtonBuilder()
        .setLabel(`${this.enabled ? 'Disable' : 'Enable'} Plugin`)
        .setStyle(this.enabled ? ButtonStyle.Danger : ButtonStyle.Success)
        .setCustomId(`togglePluginState:${this.id}`)
    ];

    if (this.plugin.metadata.link) {
      buttons.push(
        new ButtonBuilder().setLabel('Plugin Source Code').setURL(this.plugin.metadata.link).setStyle(ButtonStyle.Link)
      );
    }
    return {
      embeds: [this.toEmbed()],
      components: [new ActionRowBuilder<ButtonBuilder>().addComponents(buttons), this.getGeneralButtonsRow('plugin')]
    };
  }

  override toJSON(): DatabasePlugin {
    return { id: this.id, lastUpdated: this.lastUpdated, enabled: this.#enabled };
  }
}

export default Plugin;
