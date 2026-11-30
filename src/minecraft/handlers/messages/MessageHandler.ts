import Application from '../../../Application.ts';
import BaseManager from '../../../private/BaseManager.ts';
import GetMinecraftData from 'minecraft-data';
import GuildMessageHandler from './GuildMessageHandler.ts';
import { parseChatComponent } from '../../../utils/minecraftUtils.ts';
import { safeListener } from '../../../utils/runtimeUtils.ts';
import { toError } from '../../../utils/errorUtils.ts';
import type MinecraftManager from '../../MinecraftManager.js';
import type { ChatMessage } from 'prismarine-chat';
import type { Client } from 'minecraft-protocol';

class MessageHandler extends BaseManager {
  private readonly minecraftData;
  private readonly guild: GuildMessageHandler = new GuildMessageHandler();
  constructor(protected readonly minecraft: MinecraftManager) {
    super();
    this.minecraftData = GetMinecraftData(this.minecraft.application.config.minecraft.bot.version);
  }

  override start(): Promise<void> {
    if (this.state === 'running') return Promise.resolve();
    this.state = 'starting';
    this.stopEvents();
    this.guild.start();
    return Promise.resolve();
  }

  override stop(): Promise<void> {
    if (this.state === 'stopping' || this.state === 'idle') return Promise.resolve();
    this.state = 'stopping';
    this.guild.stop();
    this.stopEvents();
    this.state = 'idle';
    return Promise.resolve();
  }

  registerEvents(client: Client): void {
    client.on(
      'systemChat',
      safeListener(async (data: { formattedMessage: string }) => {
        const chatMessage = this.minecraft.prismarineChat.fromNotch(data.formattedMessage);
        await this.onMessage(chatMessage.toString(), chatMessage.toMotd());
      }, this.reportError)
    );
    client.on(
      'playerChat',
      safeListener((data: object) => this.onFormattedMessage(data), this.reportError)
    );
  }

  private async onFormattedMessage(data: object): Promise<void> {
    const message = (data as { formattedMessage?: string }).formattedMessage;
    let resultMessage: ChatMessage & Partial<{ unsigned: ChatMessage }>;

    if (this.minecraftData.supportFeature('clientsideChatFormatting')) {
      const verifiedPacket = data as {
        senderName?: unknown;
        targetName?: unknown;
        plainMessage?: unknown;
        unsignedContent?: unknown;
        type?: unknown;
      };
      if (typeof verifiedPacket.plainMessage !== 'string' || typeof verifiedPacket.type !== 'number') {
        throw new Error('Received a malformed formatted Minecraft chat packet.');
      }
      const rawContent = message ?? verifiedPacket.unsignedContent;
      const parameters: { content: object; sender?: object; target?: object } = {
        content: typeof rawContent === 'string' ? parseChatComponent(rawContent) : { text: verifiedPacket.plainMessage }
      };

      if (typeof verifiedPacket.senderName === 'string') {
        parameters.sender = parseChatComponent(verifiedPacket.senderName);
      }
      if (typeof verifiedPacket.targetName === 'string') {
        parameters.target = parseChatComponent(verifiedPacket.targetName);
      }
      resultMessage = this.minecraft.prismarineChat.fromNetwork(verifiedPacket.type, parameters);

      if (typeof verifiedPacket.unsignedContent === 'string') {
        resultMessage.unsigned = this.minecraft.prismarineChat.fromNetwork(verifiedPacket.type, {
          ...parameters,
          content: parseChatComponent(verifiedPacket.unsignedContent)
        });
      }
    } else {
      if (typeof message !== 'string') throw new Error('Received a Minecraft chat packet without formatted content.');
      resultMessage = this.minecraft.prismarineChat.fromNotch(message);
    }
    await this.onMessage(resultMessage.toString(), resultMessage.toMotd());
  }

  async onMessage(message: string, coloredMessage: string): Promise<void> {
    if (!this.minecraft.isBotOnline()) return;
    // NOTE: fixes "100/100     100/100 Mana" spam
    if (message.includes(' Mana') && message.includes('') && message.includes('/')) return;
    await Application.eventBus.publish('minecraftMessage', { fullMessage: message, coloredMessage });
  }

  private readonly reportError = (error: unknown): Promise<void> => this.minecraft.application.logError(toError(error));
}

export default MessageHandler;
