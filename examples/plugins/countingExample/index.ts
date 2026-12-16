import CounterCommand from './src/discord/commands/counter.ts';
import ModifyScoreButton from './src/discord/buttons/modifyScore.ts';
import SetScoreDataButton from './src/discord/buttons/setScoreData.ts';
import SetScoreDataModal from './src/discord/modals/setScoreData.ts';
import { BasePlugin, PluginMetadata } from 'Hypixel-Discord-Guild-Chat-Bridge/PluginAPI';

class CountingExamplePlugin extends BasePlugin<CountingExamplePlugin> {
  override readonly metadata = new PluginMetadata()
    .setName('Counting Example')
    .setDescription('An example plugin designed around incrementing and decrementing a count ')
    .setAuthor('Kathund');

  override registerExtensions(): Promise<void> {
    this.registerDiscordCommand((manager) => new CounterCommand(manager));
    this.registerDiscordButton((manager) => new ModifyScoreButton(manager));
    this.registerDiscordButton((manager) => new SetScoreDataButton(manager));
    this.registerDiscordModal((manager) => new SetScoreDataModal(manager));
    return Promise.resolve();
  }

  override start(): Promise<void> {
    return Promise.resolve();
  }

  override stop(): Promise<void> {
    return Promise.resolve();
  }
}

export default CountingExamplePlugin;
