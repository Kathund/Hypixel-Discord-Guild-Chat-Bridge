import { BasePlugin, PluginMetadata } from 'Hypixel-Discord-Guild-Chat-Bridge/Plugins';
import { ChannelType, Events, Message, type SendableChannels, type Webhook } from 'discord.js';
import { CommonDevs, HypixelDiscordGuildChatBridgeError } from 'Hypixel-Discord-Guild-Chat-Bridge/Core';
import { getFullUserDisplayName, safeListener, titleCase, toError } from 'Hypixel-Discord-Guild-Chat-Bridge/Utils';
import type {
  MinecraftGuildMessageEvent,
  MinecraftMessageEvent,
  MinecraftOfficerMessageEvent
} from 'Hypixel-Discord-Guild-Chat-Bridge/Types';

class BridgeChatsPlugin extends BasePlugin<BridgeChatsPlugin> {
  override readonly metadata = new PluginMetadata()
    .setName('Bridge Chats')
    .setDescription('Bridges in game minecraft channels with a discord channel')
    .setAuthor('Kathund')
    .setConfig((config) =>
      config
        .addDiscordChannelOption((option) =>
          option.setName('debug').setDescription('The discord channel you want to use for the debug channel')
        )
        .addDiscordChannelOption((option) =>
          option.setName('guild').setDescription('The discord channel you want to use for the guild channel')
        )
        .addDiscordChannelOption((option) =>
          option.setName('officer').setDescription('The discord channel you want to use for the officer channel')
        )
    )
    .setEnabledByDefault(true)
    .setCanBeDisabled(false);

  override registerExtensions(): Promise<void> {
    return Promise.resolve();
  }

  override start(): Promise<void> {
    this.subscribe('minecraftMessage', (event) => this.onMinecraftMessage(event, 'debug'));
    this.subscribe('minecraftGuildMessage', (event) => this.onMinecraftMessage(event, 'guild'));
    this.subscribe('minecraftOfficerMessage', (event) => this.onMinecraftMessage(event, 'officer'));

    if (this.application.discord.hasClient()) {
      this.application.discord.client.on(
        Events.MessageCreate,
        safeListener((message) => this.onDiscordMessage(message), this.reportError)
      );
    }
    return Promise.resolve();
  }

  override stop(): Promise<void> {
    this.stopEvents();
    return Promise.resolve();
  }

  private async getChannel(type: 'debug' | 'guild' | 'officer'): Promise<SendableChannels | null> {
    if (!this.application.discord.isGuildReady()) {
      await this.application.discord.loadGuild();
      throw new HypixelDiscordGuildChatBridgeError("The discord server isn't ready. Please try again later");
    }

    const config = this.config.getDiscordChannelOption(type, false);
    if (!config) return null;

    const channel = await this.application.discord.client.channels.fetch(config);
    if (channel === null || !channel.isSendable()) {
      throw new HypixelDiscordGuildChatBridgeError(`Channel "${type}" not found!`);
    }
    return channel;
  }

  private async getWebhook(type: 'debug' | 'guild' | 'officer'): Promise<Webhook | null> {
    if (!this.application.discord.isGuildReady()) {
      await this.application.discord.loadGuild();
      throw new HypixelDiscordGuildChatBridgeError("The discord server isn't ready. Please try again later");
    }

    const channel = await this.getChannel(type);
    if (channel === null) return null;
    if (channel.type !== ChannelType.GuildText) {
      throw new HypixelDiscordGuildChatBridgeError(`Channel "${type}" not found!`);
    }

    const webhooks = await channel.fetchWebhooks();
    const hook = webhooks.find(
      (webhook) =>
        webhook.owner?.id === this.application.discord.client?.user?.id &&
        webhook.token !== null &&
        webhook.channelId === channel.id
    );
    if (hook) return hook;

    try {
      return await channel.createWebhook({
        name: titleCase(`${type} Bridge Webhook`),
        avatar: CommonDevs.Kathund.avatarURL,
        reason: 'Create a webhook for the guild chat bridge'
      });
    } catch (error) {
      console.log(error);
      throw new HypixelDiscordGuildChatBridgeError(
        'Unable to create a webhook. Please make sure the bot has the `MANAGE_WEBHOOKS` permission.'
      );
    }
  }

  private onMinecraftMessage(event: MinecraftMessageEvent, type: 'debug'): Promise<void>;
  private onMinecraftMessage(event: MinecraftGuildMessageEvent, type: 'guild'): Promise<void>;
  private onMinecraftMessage(event: MinecraftOfficerMessageEvent, type: 'officer'): Promise<void>;
  private async onMinecraftMessage(
    event: MinecraftMessageEvent | MinecraftGuildMessageEvent | MinecraftOfficerMessageEvent,
    type: 'debug' | 'guild' | 'officer'
  ): Promise<void> {
    const webhook = await this.getWebhook(type);
    if (webhook === null) return;
    if (type === 'debug') {
      await webhook.send({ content: event.coloredMessage || '_ _' });
      return;
    }
    const channelMessage = event as MinecraftGuildMessageEvent | MinecraftOfficerMessageEvent;
    await webhook.send({
      content: `${channelMessage.channel} > ${channelMessage.username}: ${channelMessage.message}`,
      avatarURL: `"https://nmsr.nickac.dev/face/${channelMessage.username}`,
      username: channelMessage.username
    });
  }

  private onDiscordMessage(message: Message): Promise<void> {
    if (message.author.bot) return Promise.resolve();
    if (this.config.getDiscordChannelOption('debug', false) === message.channel.id) {
      this.onDiscordDebugMessage(message);
    }
    if (this.config.getDiscordChannelOption('guild', false) === message.channel.id) {
      this.onDiscordGuildMessage(message);
    }
    if (this.config.getDiscordChannelOption('officer', false) === message.channel.id) {
      this.onDiscordOfficerMessage(message);
    }
    return Promise.resolve();
  }

  private onDiscordDebugMessage(message: Message) {
    if (!this.application.minecraft.isBotOnline()) return;
    this.application.minecraft.bot.chat(message.content);
  }

  private onDiscordGuildMessage(message: Message) {
    if (!this.application.minecraft.isBotOnline()) return;
    this.application.minecraft.bot.chat(`/gc ${getFullUserDisplayName(message.author, false)} > ${message.content}`);
  }

  private onDiscordOfficerMessage(message: Message) {
    if (!this.application.minecraft.isBotOnline()) return;
    this.application.minecraft.bot.chat(`/oc ${getFullUserDisplayName(message.author, false)} > ${message.content}`);
  }

  private readonly reportError = (error: unknown): Promise<void> => this.application.logError(toError(error));
}

export default BridgeChatsPlugin;
