import { BasePlugin, PluginMetadata } from 'Hypixel-Discord-Guild-Chat-Bridge/PluginAPI';

class MinimalExamplePlugin extends BasePlugin<MinimalExamplePlugin> {
  override readonly metadata = new PluginMetadata()
    .setName('Minimal Example')
    .setDescription('An very minimal plugin just to have an example going')
    .setAuthor('Kathund');

  override registerExtensions(): Promise<void> {
    return Promise.resolve();
  }

  override start(): Promise<void> {
    return Promise.resolve();
  }

  override stop(): Promise<void> {
    return Promise.resolve();
  }
}

export default MinimalExamplePlugin;
