import CreditsCommand from './src/discord/commmands/credits.ts';
import InformationCommand from './src/discord/commmands/infomation.ts';
import RefreshDataButton from './src/discord/buttons/database/refreshData.ts';
import ViewCreditsButton from './src/discord/buttons/viewCredits.ts';
import ViewInformationButton from './src/discord/buttons/viewInfomation.ts';
import { BasePlugin, PluginMetadata } from 'Hypixel-Discord-Guild-Chat-Bridge/Plugins';

class GeneralPlugin extends BasePlugin<GeneralPlugin> {
  override readonly metadata = new PluginMetadata()
    .setName('General')
    .setDescription('Misc/Random things')
    .setAuthor('Kathund')
    .setEnabledByDefault(true)
    .setCanBeDisabled(false);

  override registerExtensions(): Promise<void> {
    this.registerDiscordButton((manager) => new RefreshDataButton(manager));
    this.registerDiscordButton((manager) => new ViewCreditsButton(manager));
    this.registerDiscordCommand((manager) => new CreditsCommand(manager));
    this.registerDiscordButton((manager) => new ViewInformationButton(manager));
    this.registerDiscordCommand((manager) => new InformationCommand(manager));
    return Promise.resolve();
  }

  override start(): Promise<void> {
    return Promise.resolve();
  }

  override stop(): Promise<void> {
    return Promise.resolve();
  }
}

export default GeneralPlugin;
