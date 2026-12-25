import { BasePlugin, PluginMetadata } from 'Hypixel-Discord-Guild-Chat-Bridge/Plugins';
import type { MinecraftMessageEventWithRank } from 'Hypixel-Discord-Guild-Chat-Bridge/Types';

class AutoFriendPlugin extends BasePlugin<AutoFriendPlugin> {
  override readonly metadata = new PluginMetadata()
    .setName('Auto Friend')
    .setDescription('Automatically accepts incoming friends')
    .setAuthor('Kathund');

  override registerExtensions(): Promise<void> {
    return Promise.resolve();
  }

  override start(): Promise<void> {
    this.subscribe('minecraftIncommingFriendRequestMessage', (event) => this.onIncommingFriendRequest(event));
    return Promise.resolve();
  }

  override stop(): Promise<void> {
    this.stopEvents();
    return Promise.resolve();
  }

  private onIncommingFriendRequest(event: MinecraftMessageEventWithRank) {
    if (!this.application.minecraft.isBotOnline()) return;
    this.application.minecraft.bot.chat(`/friend accept ${event.username}`);
  }
}

export default AutoFriendPlugin;
