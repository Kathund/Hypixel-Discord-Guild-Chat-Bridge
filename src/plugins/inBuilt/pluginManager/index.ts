import ConfigPluginButton from './src/discord/buttons/configPlugin.ts';
import ConfigPluginModal from './src/discord/modals/configPlugin.ts';
import ConfigPluginSelect from './src/discord/stringSelectMenus/configPlugin.ts';
import DisablePluginButton from './src/discord/buttons/disablePlugin.ts';
import EnablePluginButton from './src/discord/buttons/enablePlugin.ts';
import ManagePluginsCommand from './src/discord/commmands/managePlugins.ts';
import { BasePlugin, PluginMetadata } from 'Hypixel-Discord-Guild-Chat-Bridge/Plugins';

class PluginManagerPlugin extends BasePlugin<PluginManagerPlugin> {
  override readonly metadata = new PluginMetadata()
    .setName('Plugin Manager')
    .setDescription('Manage the plugins loaded into the bot')
    .setAuthor('Kathund')
    .setEnabledByDefault(true)
    .setCanBeDisabled(false);

  override registerExtensions(): Promise<void> {
    this.registerDiscordButton((manager) => new ConfigPluginButton(manager));
    this.registerDiscordModal((manager) => new ConfigPluginModal(manager));
    this.registerDiscordStringSelectMenu((manager) => new ConfigPluginSelect(manager));
    this.registerDiscordButton((manager) => new DisablePluginButton(manager));
    this.registerDiscordButton((manager) => new EnablePluginButton(manager));
    this.registerDiscordCommand((manager) => new ManagePluginsCommand(manager));
    return Promise.resolve();
  }

  override start(): Promise<void> {
    return Promise.resolve();
  }

  override stop(): Promise<void> {
    return Promise.resolve();
  }
}

export default PluginManagerPlugin;
