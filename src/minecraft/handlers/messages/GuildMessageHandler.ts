import Application from '../../../Application.ts';
import BaseManager from '../../../private/BaseManager.ts';
import type {
  GuildMemberKickedRegexResult,
  GuildMemberOnlineStateRegexResult,
  GuildMemberRankChangeResult,
  GuildMemberRegexResult,
  GuildMessageRegexResult,
  MinecraftMessageEvent
} from '../../../types/minecraft.ts';

class GuildMessageHandler extends BaseManager {
  override start(): Promise<void> {
    if (this.state === 'running') return Promise.resolve();
    this.state = 'starting';
    this.stopEvents();
    this.subscribe('minecraftMessage', (event) => this.onMessage(event));
    return Promise.resolve();
  }

  override stop(): Promise<void> {
    if (this.state === 'stopping' || this.state === 'idle') return Promise.resolve();
    this.state = 'stopping';
    this.stopEvents();
    this.state = 'idle';
    return Promise.resolve();
  }

  private async onMessage(event: MinecraftMessageEvent): Promise<void> {
    const isGuildBasedMessage = this.isGuildBasedMessage(event.fullMessage);
    if (isGuildBasedMessage) {
      if (isGuildBasedMessage.groups.channel === 'Guild') {
        await Application.eventBus.publish('minecraftGuildMessage', {
          ...event,
          ...isGuildBasedMessage.groups,
          channel: 'Guild'
        });
      } else {
        await Application.eventBus.publish('minecraftOfficerMessage', {
          ...event,
          ...isGuildBasedMessage.groups,
          channel: 'Officer'
        });
      }
    }

    const isGuildMemberOnlineStateMessage = this.isGuildMemberOnlineStateMessage(event.fullMessage);
    if (isGuildMemberOnlineStateMessage) {
      await Application.eventBus.publish('minecraftGuildMemberOnlineStateChange', {
        ...event,
        ...isGuildMemberOnlineStateMessage.groups
      });
    }

    const isGuildMemberLeftMessage = this.isGuildMemberLeftMessage(event.fullMessage);
    if (isGuildMemberLeftMessage) {
      await Application.eventBus.publish('minecraftGuildMemberLeft', { ...event, ...isGuildMemberLeftMessage.groups });
    }

    const isGuildMemberKickedMessage = this.isGuildMemberKickedMessage(event.fullMessage);
    if (isGuildMemberKickedMessage) {
      await Application.eventBus.publish('minecraftGuildMemberKicked', {
        ...event,
        ...isGuildMemberKickedMessage.groups
      });
    }

    const isGuildMemberJoinedMessage = this.isGuildMemberJoinedMessage(event.fullMessage);
    if (isGuildMemberJoinedMessage) {
      await Application.eventBus.publish('minecraftGuildMemberJoined', {
        ...event,
        ...isGuildMemberJoinedMessage.groups
      });
    }

    const isGuildMemberRankChangeMessage = this.isGuildMemberRankChangeMessage(event.fullMessage);
    if (isGuildMemberRankChangeMessage) {
      await Application.eventBus.publish('minecraftGuildMemberRankChange', {
        ...event,
        ...isGuildMemberRankChangeMessage.groups
      });
    }
  }

  isGuildBasedMessage(message: string): GuildMessageRegexResult | null {
    const match =
      /^(?<channel>Guild|Officer) > (?<rank>(?:\[.*?\])?)\s*(?<username>[^\s]+)\s*(?<guildRank>\[.*?\])?\s*: (?<message>.*)/.exec(
        message
      );
    const groups = match?.groups;
    const channel = groups?.channel;
    if (
      !match ||
      !groups ||
      (channel !== 'Guild' && channel !== 'Officer') ||
      groups.username === undefined ||
      groups.message === undefined
    ) {
      return null;
    }

    const normalizedGroups: GuildMessageRegexResult['groups'] = {
      channel,
      rank: groups.rank || null,
      username: groups.username,
      guildRank: groups.guildRank || null,
      message: groups.message
    };
    return Object.assign(match, { groups: normalizedGroups });
  }

  isGuildMessage(message: string): boolean {
    return this.isGuildBasedMessage(message)?.groups.channel === 'Guild';
  }

  isOfficerMessage(message: string): boolean {
    return this.isGuildBasedMessage(message)?.groups.channel === 'Officer';
  }

  isGuildMemberOnlineStateMessage(message: string): GuildMemberOnlineStateRegexResult | null {
    const match = /^Guild > (?<username>\S+) (?<action>joined|left)/.exec(message);
    const groups = match?.groups;
    const action = groups?.channel;
    if (!match || !groups || (action !== 'Joined' && action !== 'Left') || groups.username === undefined) {
      return null;
    }

    const normalizedGroups: GuildMemberOnlineStateRegexResult['groups'] = { username: groups.username, action };
    return Object.assign(match, { groups: normalizedGroups });
  }

  isGuildMemberLeftMessage(message: string): GuildMemberRegexResult | null {
    const match = /^(?:\\[.+] )?(?<name>[a-zA-Z0-9_]+) left the guild/.exec(message);
    const groups = match?.groups;
    if (!match || !groups || groups.username === undefined) {
      return null;
    }

    const normalizedGroups: GuildMemberRegexResult['groups'] = { username: groups.username };
    return Object.assign(match, { groups: normalizedGroups });
  }

  isGuildMemberKickedMessage(message: string): GuildMemberKickedRegexResult | null {
    const match =
      /^(?:\\[.+] )?(?<name>[a-zA-Z0-9_]+) was kicked from the guild by (?:\\[.+] )?(?<kickedBy>[a-zA-Z0-9_]+)!/.exec(
        message
      );
    const groups = match?.groups;
    if (!match || !groups || groups.username === undefined || groups.kickedBy === undefined) {
      return null;
    }

    const normalizedGroups: GuildMemberKickedRegexResult['groups'] = {
      username: groups.username,
      kickedBy: groups.kickedBy
    };
    return Object.assign(match, { groups: normalizedGroups });
  }

  isGuildMemberJoinedMessage(message: string): GuildMemberRegexResult | null {
    const match = /^(?:\\[.+] )?(?<name>[a-zA-Z0-9_]+) joined the guild/.exec(message);
    const groups = match?.groups;
    if (!match || !groups || groups.username === undefined) {
      return null;
    }

    const normalizedGroups: GuildMemberRegexResult['groups'] = { username: groups.username };
    return Object.assign(match, { groups: normalizedGroups });
  }

  isGuildMemberRankChangeMessage(message: string): GuildMemberRankChangeResult | null {
    const match =
      /^(?:\[(?<rank>.+)] )?(?<name>[a-zA-Z0-9_]+) was (?<action>promoted|demoted) from (?<oldRank>.+?) to (?<newRank>.+)$/.exec(
        message
      );
    const groups = match?.groups;
    const action = groups?.action;
    if (
      !match ||
      !groups ||
      (action !== 'promoted' && action !== 'demoted') ||
      groups.username === undefined ||
      groups.oldRank === undefined ||
      groups.newRank === undefined
    ) {
      return null;
    }

    const normalizedGroups: GuildMemberRankChangeResult['groups'] = {
      rank: groups.rank || null,
      username: groups.username,
      action,
      newRank: groups.newRank,
      oldRank: groups.oldRank
    };
    return Object.assign(match, { groups: normalizedGroups });
  }
}

export default GuildMessageHandler;
