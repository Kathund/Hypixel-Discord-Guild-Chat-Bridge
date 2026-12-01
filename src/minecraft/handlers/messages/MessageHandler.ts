import Application from '../../../Application.ts';
import BaseManager from '../../../private/BaseManager.ts';
import FriendMessageHandler from './FriendsMessageHandler.ts';
import GetMinecraftData from 'minecraft-data';
import GuildMessageHandler from './GuildMessageHandler.ts';
import { parseChatComponent } from '../../../utils/minecraftUtils.ts';
import { safeListener } from '../../../utils/runtimeUtils.ts';
import { toError } from '../../../utils/errorUtils.ts';
import type MinecraftManager from '../../MinecraftManager.js';
import type { ChatMessage } from 'prismarine-chat';
import type { Client } from 'minecraft-protocol';
import type {
  InvalidUsageRegexResult,
  MemberRegexResult,
  MinecraftEventMap,
  MinecraftEventName,
  MinecraftMessageEvent
} from '../../../types/minecraft.ts';

class MessageHandler extends BaseManager {
  private readonly minecraftData;
  private readonly friend: FriendMessageHandler = new FriendMessageHandler();
  private readonly guild: GuildMessageHandler = new GuildMessageHandler();
  constructor(protected readonly minecraft: MinecraftManager) {
    super();
    this.minecraftData = GetMinecraftData(this.minecraft.application.config.minecraft.bot.version);
  }

  override start(): Promise<void> {
    if (this.state === 'running') return Promise.resolve();
    this.state = 'starting';
    this.stopEvents();
    this.friend.start();
    this.guild.start();
    return Promise.resolve();
  }

  override stop(): Promise<void> {
    if (this.state === 'stopping' || this.state === 'idle') return Promise.resolve();
    this.state = 'stopping';
    this.guild.stop();
    this.friend.stop();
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

  async onMessage(fullMessage: string, coloredMessage: string): Promise<void> {
    if (!this.minecraft.isBotOnline()) return;
    // NOTE: fixes "100/100     100/100 Mana" spam
    if (fullMessage.includes(' Mana') && fullMessage.includes('') && fullMessage.includes('/')) return;

    const publish = async <Event extends MinecraftEventName>(
      eventName: Event,
      payload: Omit<MinecraftEventMap[Event], keyof MinecraftMessageEvent>
    ): Promise<void> => {
      return await Application.eventBus.publish(eventName, {
        fullMessage,
        coloredMessage,
        ...payload
      } as MinecraftEventMap[Event]);
    };

    await publish('minecraftMessage', {});

    const isPlayerNotFoundMessage = this.isPlayerNotFoundMessage(fullMessage);
    if (isPlayerNotFoundMessage) {
      await publish('minecraftPlayerNotFoundMessage', isPlayerNotFoundMessage.groups);
    }

    const isInvalidUsageMessage = this.isInvalidUsageMessage(fullMessage);
    if (isInvalidUsageMessage) {
      await publish('minecraftInvalidUsageMessage', isInvalidUsageMessage.groups);
    }

    if (this.isNoPermissionMessage(fullMessage)) await publish('minecraftNoPermissionMessage', {});
    if (this.isRepeatMessage(fullMessage)) await publish('minecraftRepeatMessage', {});
  }

  isPlayerNotFoundMessage(message: string): MemberRegexResult | null {
    const match = /^Can't find a player by the name of '(?<username>[a-zA-Z0-9_]+)'/.exec(message);

    const groups = match?.groups;
    if (!match || !groups || groups.username === undefined) {
      return null;
    }

    const normalizedGroups: MemberRegexResult['groups'] = { username: groups.username };
    return Object.assign(match, { groups: normalizedGroups });
  }

  isInvalidUsageMessage(message: string): InvalidUsageRegexResult | null {
    const match = /^Invalid usage! '(?<correct>.+)'/.exec(message);

    const groups = match?.groups;
    if (!match || !groups || groups.correct === undefined) {
      return null;
    }

    const normalizedGroups: InvalidUsageRegexResult['groups'] = { correct: groups.correct };
    return Object.assign(match, { groups: normalizedGroups });
  }

  isNoPermissionMessage(message: string): boolean {
    return (
      (message.includes('You must be the Guild Master to use that command!') ||
        message.includes('You do not have permission to use this command!') ||
        message.includes(
          "I'm sorry, but you do not have permission to perform this command. Please contact the server administrators if you believe that this is in error."
        ) ||
        message.includes('You cannot mute a guild member with a higher guild rank!') ||
        message.includes('You cannot kick this player!') ||
        message.includes('You can only promote up to your own rank!') ||
        message.includes('You cannot mute yourself from the guild!') ||
        message.includes("is the guild master so can't be demoted!") ||
        message.includes("is the guild master so can't be promoted anymore!") ||
        message.includes('You do not have permission to kick people from the guild!')) &&
      !message.includes(':')
    );
  }

  isRepeatMessage(message: string): boolean {
    return message === 'You cannot say the same message twice!';
  }

  private readonly reportError = (error: unknown): Promise<void> => this.minecraft.application.logError(toError(error));
}

export default MessageHandler;
