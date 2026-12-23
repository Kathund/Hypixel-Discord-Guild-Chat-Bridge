import { type Message, MessageType } from 'discord.js';
import { getFullUserDisplayName } from 'Hypixel-Discord-Guild-Chat-Bridge/Utils';
import type DiscordManager from '../DiscordManager.ts';

class MessageHandler {
  constructor(private readonly discord: DiscordManager) {}

  async onMessage(message: Message) {
    if (message.type === MessageType.ThreadCreated) await this.onThreadCreated(message);
    if (message.author.bot) return;
    if (
      this.discord.application.config.bridge.channels.debug.channel !== null &&
      message.channel.id === this.discord.application.config.bridge.channels.debug.channel
    ) {
      this.onDebugMessage(message);
    }
    if (
      this.discord.application.config.bridge.channels.guild.channel !== null &&
      message.channel.id === this.discord.application.config.bridge.channels.guild.channel
    ) {
      this.onGuildMessage(message);
    }
    if (
      this.discord.application.config.bridge.channels.officer.channel !== null &&
      message.channel.id === this.discord.application.config.bridge.channels.officer.channel
    ) {
      this.onOfficerMessage(message);
    }
  }

  private async onThreadCreated(message: Message) {
    if (message.author.id !== message.client.user.id) return;
    await message.delete().catch();
  }

  private onDebugMessage(message: Message) {
    if (!this.discord.application.config.bridge.channels.debug.enabled) return;
    if (!this.discord.application.minecraft.isBotOnline()) return;
    this.discord.application.minecraft.bot.chat(message.content);
  }

  private onGuildMessage(message: Message) {
    if (!this.discord.application.config.bridge.channels.guild.enabled) return;
    if (!this.discord.application.minecraft.isBotOnline()) return;
    this.discord.application.minecraft.bot.chat(
      `/gc ${getFullUserDisplayName(message.author, false)} > ${message.content}`
    );
  }

  private onOfficerMessage(message: Message) {
    if (!this.discord.application.config.bridge.channels.officer.enabled) return;
    if (!this.discord.application.minecraft.isBotOnline()) return;
    this.discord.application.minecraft.bot.chat(
      `/oc ${getFullUserDisplayName(message.author, false)} > ${message.content}`
    );
  }
}

export default MessageHandler;
