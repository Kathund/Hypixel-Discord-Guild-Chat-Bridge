import Application from '../../../Application.ts';
import BaseManager from '../../../private/BaseManager.ts';
import type {
  GuildChatMutedRegexResult,
  GuildMasterTransferRegexResult,
  GuildMemberKickedRegexResult,
  GuildMemberLowestHighestRankRegexResult,
  GuildMemberMutedRegexResult,
  GuildMemberOnlineStateRegexResult,
  GuildMemberRankChangeRegexResult,
  GuildMemberRegexResult,
  GuildMemberUnmutedRegexResult,
  GuildMemberWithRankRegexResult,
  GuildMessageRegexResult,
  GuildRenameRegexResult,
  MinecraftEventMap,
  MinecraftEventName,
  MinecraftMessageEvent,
  SetRankFailRegexResult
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

  private async onMessage({ fullMessage, coloredMessage }: MinecraftMessageEvent): Promise<void> {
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
    fullMessage = fullMessage.replaceAll('----------------------------------------------------', '');

    const isGuildBasedMessage = this.isGuildBasedMessage(fullMessage);
    if (isGuildBasedMessage) {
      if (isGuildBasedMessage.groups.channel === 'Guild') {
        await publish('minecraftGuildMessage', { ...isGuildBasedMessage.groups, channel: 'Guild' });
      } else {
        await publish('minecraftOfficerMessage', { ...isGuildBasedMessage.groups, channel: 'Officer' });
      }
    }

    const isGuildMemberOnlineStateMessage = this.isGuildMemberOnlineStateMessage(fullMessage);
    if (isGuildMemberOnlineStateMessage) {
      await publish('minecraftGuildMemberOnlineStateChangeMessage', isGuildMemberOnlineStateMessage.groups);
    }

    const isGuildMemberLeftMessage = this.isGuildMemberLeftMessage(fullMessage);
    if (isGuildMemberLeftMessage) {
      await publish('minecraftGuildMemberLeftMessage', isGuildMemberLeftMessage.groups);
    }

    const isGuildMemberKickedMessage = this.isGuildMemberKickedMessage(fullMessage);
    if (isGuildMemberKickedMessage) {
      await publish('minecraftGuildMemberKickedMessage', isGuildMemberKickedMessage.groups);
    }

    const isGuildMemberJoinedMessage = this.isGuildMemberJoinedMessage(fullMessage);
    if (isGuildMemberJoinedMessage) {
      await publish('minecraftGuildMemberJoinedMessage', isGuildMemberJoinedMessage.groups);
    }

    const isGuildMemberRankChangeMessage = this.isGuildMemberRankChangeMessage(fullMessage);
    if (isGuildMemberRankChangeMessage) {
      await publish('minecraftGuildMemberRankChangeMessage', isGuildMemberRankChangeMessage.groups);
    }

    const isGuildChatMuteMessage = this.isGuildChatMuteMessage(fullMessage);
    if (isGuildChatMuteMessage) {
      await publish('minecraftGuildChatMutedMessage', isGuildChatMuteMessage.groups);
    }

    const isGuildChatUnmuteMessage = this.isGuildChatUnmuteMessage(fullMessage);
    if (isGuildChatUnmuteMessage) {
      await publish('minecraftGuildChatUnmutedMessage', isGuildChatUnmuteMessage.groups);
    }

    const isGuildMemberMutedMessage = this.isGuildMemberMutedMessage(fullMessage);
    if (isGuildMemberMutedMessage) {
      await publish('minecraftGuildMemberMutedMessage', isGuildMemberMutedMessage.groups);
    }

    const isGuildMemberUnutedMessage = this.isGuildMemberUnutedMessage(fullMessage);
    if (isGuildMemberUnutedMessage) {
      await publish('minecraftGuildMemberUnmutedMessage', isGuildMemberUnutedMessage.groups);
    }

    const isGuildMasterTransferMessage = this.isGuildMasterTransferMessage(fullMessage);
    if (isGuildMasterTransferMessage) {
      await publish('minecraftGuildMasterTransferMessage', isGuildMasterTransferMessage.groups);
    }

    const isGuildMasterTransferRankTooLowMessage = this.isGuildMasterTransferRankTooLowMessage(fullMessage);
    if (isGuildMasterTransferRankTooLowMessage) {
      await publish('minecraftGuildMasterTransferRankTooLowMessage', isGuildMasterTransferRankTooLowMessage.groups);
    }

    const isGuildRenameMessage = this.isGuildRenameMessage(fullMessage);
    if (isGuildRenameMessage) {
      await publish('minecraftGuildRenameMessage', isGuildRenameMessage.groups);
    }

    const isGuildDisbandMessage = this.isGuildDisbandMessage(fullMessage);
    if (isGuildDisbandMessage) {
      await publish('minecraftGuildDisbandMessage', isGuildDisbandMessage.groups);
    }

    const isGuildMemberLowestHighestRankMessage = this.isGuildMemberLowestHighestRankMessage(fullMessage);
    if (isGuildMemberLowestHighestRankMessage) {
      await publish('minecraftGuildMemberLowestHighestRankMessage', isGuildMemberLowestHighestRankMessage.groups);
    }

    const isPlayerNotInGuildMessage = this.isPlayerNotInGuildMessage(fullMessage);
    if (isPlayerNotInGuildMessage) {
      await publish('minecraftPlayerNotInGuildMessage', isPlayerNotInGuildMessage.groups);
    }

    const isSetRankFailMessage = this.isSetRankFailMessage(fullMessage);
    if (isSetRankFailMessage) {
      await publish('minecraftSetRankFailMessage', isSetRankFailMessage.groups);
    }

    const isGuildMemberJoinRequestMessage = this.isGuildMemberJoinRequestMessage(fullMessage);
    if (isGuildMemberJoinRequestMessage) {
      await publish('minecraftGuildMemberJoinRequestMessage', isGuildMemberJoinRequestMessage.groups);
    }

    const isGuildMemberInviteMessage = this.isGuildMemberInviteMessage(fullMessage);
    if (isGuildMemberInviteMessage) {
      await publish('minecraftGuildMemberInviteMessage', isGuildMemberInviteMessage.groups);
    }

    const isOfflineGuildMemberInviteMessage = this.isOfflineGuildMemberInviteMessage(fullMessage);
    if (isOfflineGuildMemberInviteMessage) {
      await publish('minecraftOfflineGuildMemberInviteMessage', isOfflineGuildMemberInviteMessage.groups);
    }
    if (this.isFailedGuildMemberInviteMessage(fullMessage)) {
      await publish('minecraftFailedGuildMemberInviteMessage', {});
    }

    if (this.isGuildMuteTooLongMessage(fullMessage)) {
      await publish('minecraftGuildMuteTooLongMessage', {});
    }

    if (this.isGuildMemberNotMutedMessage(fullMessage)) {
      await publish('minecraftGuildMemberNotMutedMessage', {});
    }

    if (this.isGuildMemberAlreadyHasRankMessage(fullMessage)) {
      await publish('minecraftGuildMemberAlreadyHasrankMessage', {});
    }

    if (this.isGuildMemberAlreadyMutedMessage(fullMessage)) {
      await publish('minecraftGuildMemberAlreadyMutedMessage', {});
    }

    if (this.isGuildFullMessage(fullMessage)) {
      await publish('minecraftGuildFullMessage', {});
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
    const action = groups?.action;
    if (!match || !groups || (action !== 'Joined' && action !== 'Left') || groups.username === undefined) {
      return null;
    }

    const normalizedGroups: GuildMemberOnlineStateRegexResult['groups'] = { username: groups.username, action };
    return Object.assign(match, { groups: normalizedGroups });
  }

  isGuildMemberLeftMessage(message: string): GuildMemberWithRankRegexResult | null {
    const match = /^(?:\[(?<rank>.+)] )?(?<username>[a-zA-Z0-9_]+) left the guild!/.exec(message);
    const groups = match?.groups;
    if (!match || !groups || groups.username === undefined) {
      return null;
    }

    const normalizedGroups: GuildMemberWithRankRegexResult['groups'] = {
      rank: groups.rank || null,
      username: groups.username
    };
    return Object.assign(match, { groups: normalizedGroups });
  }

  isGuildMemberKickedMessage(message: string): GuildMemberKickedRegexResult | null {
    const match =
      /^(?:\[(?<rank>.+)] )?(?<username>[a-zA-Z0-9_]+) was kicked from the guild by (?:\\[.+] )?(?<kickedBy>[a-zA-Z0-9_]+)!/.exec(
        message
      );
    const groups = match?.groups;
    if (!match || !groups || groups.username === undefined || groups.kickedBy === undefined) {
      return null;
    }

    const normalizedGroups: GuildMemberKickedRegexResult['groups'] = {
      rank: groups.rank || null,
      username: groups.username,
      kickedBy: groups.kickedBy
    };
    return Object.assign(match, { groups: normalizedGroups });
  }

  isGuildMemberJoinedMessage(message: string): GuildMemberWithRankRegexResult | null {
    const match = /^(?:\[(?<rank>.+)] )?(?<username>[a-zA-Z0-9_]+) joined the guild/.exec(message);
    const groups = match?.groups;
    if (!match || !groups || groups.username === undefined) {
      return null;
    }

    const normalizedGroups: GuildMemberWithRankRegexResult['groups'] = {
      rank: groups.rank || null,
      username: groups.username
    };
    return Object.assign(match, { groups: normalizedGroups });
  }

  isGuildMemberRankChangeMessage(message: string): GuildMemberRankChangeRegexResult | null {
    const match =
      /^(?:\[(?<rank>.+)] )?(?<username>[a-zA-Z0-9_]+) was (?<action>promoted|demoted) from (?<oldRank>.+?) to (?<newRank>.+)/.exec(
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

    const normalizedGroups: GuildMemberRankChangeRegexResult['groups'] = {
      rank: groups.rank || null,
      username: groups.username,
      action,
      newRank: groups.newRank,
      oldRank: groups.oldRank
    };
    return Object.assign(match, { groups: normalizedGroups });
  }

  isGuildChatMuteMessage(message: string): GuildChatMutedRegexResult | null {
    const match = /^(?:\[(?<rank>.+)] )?(?<username>[a-zA-Z0-9_]+) has muted the guild chat for (?<duration>.+?)/.exec(
      message
    );
    const groups = match?.groups;
    if (!match || !groups || groups.username === undefined || groups.duration === undefined) {
      return null;
    }

    const normalizedGroups: GuildChatMutedRegexResult['groups'] = {
      rank: groups.rank || null,
      username: groups.username,
      duration: groups.duration
    };
    return Object.assign(match, { groups: normalizedGroups });
  }

  isGuildChatUnmuteMessage(message: string): GuildMemberWithRankRegexResult | null {
    const match = /^(?:\[(?<rank>.+)] )?(?<username>[a-zA-Z0-9_]+) has unmuted the guild chat!/.exec(message);
    const groups = match?.groups;
    if (!match || !groups || groups.username === undefined) {
      return null;
    }

    const normalizedGroups: GuildMemberWithRankRegexResult['groups'] = {
      rank: groups.rank || null,
      username: groups.username
    };
    return Object.assign(match, { groups: normalizedGroups });
  }

  isGuildMemberMutedMessage(message: string): GuildMemberMutedRegexResult | null {
    const match =
      /^(?:\[(?<rank>.+)] )?(?<username>[a-zA-Z0-9_]+) has muted (?:\[(?<mutedRank>.+)] )?(?<mutedUsername>[a-zA-Z0-9_]+) for (?<duration>.+?)/.exec(
        message
      );
    const groups = match?.groups;
    if (
      !match ||
      !groups ||
      groups.username === undefined ||
      groups.duration === undefined ||
      groups.mutedUsername === undefined
    ) {
      return null;
    }

    const normalizedGroups: GuildMemberMutedRegexResult['groups'] = {
      rank: groups.rank || null,
      username: groups.username,
      mutedRank: groups.mutedRank || null,
      mutedUsername: groups.mutedUsername,
      duration: groups.duration
    };
    return Object.assign(match, { groups: normalizedGroups });
  }

  isGuildMemberUnutedMessage(message: string): GuildMemberUnmutedRegexResult | null {
    const match =
      /^(?:\[(?<rank>.+)] )?(?<username>[a-zA-Z0-9_]+) has unmuted (?:\[(?<mutedRank>.+)] )?(?<mutedUsername>[a-zA-Z0-9_]+)/.exec(
        message
      );
    const groups = match?.groups;
    if (!match || !groups || groups.username === undefined || groups.mutedUsername === undefined) {
      return null;
    }

    const normalizedGroups: GuildMemberUnmutedRegexResult['groups'] = {
      rank: groups.rank || null,
      username: groups.username,
      mutedRank: groups.mutedRank || null,
      mutedUsername: groups.mutedUsername
    };
    return Object.assign(match, { groups: normalizedGroups });
  }

  isGuildMasterTransferMessage(message: string): GuildMasterTransferRegexResult | null {
    const match =
      /^(?:\[(?<rank>.+)] )?(?<username>[a-zA-Z0-9_]+) transferred Guild Master rank to (?:\[(?<newRank>.+)] )?(?<newUsername>[a-zA-Z0-9_]+)/.exec(
        message
      );
    const groups = match?.groups;
    if (!match || !groups || groups.username === undefined || groups.newUsername === undefined) {
      return null;
    }

    const normalizedGroups: GuildMasterTransferRegexResult['groups'] = {
      rank: groups.rank || null,
      username: groups.username,
      newRank: groups.newRank || null,
      newUsername: groups.newUsername
    };
    return Object.assign(match, { groups: normalizedGroups });
  }

  isGuildMasterTransferRankTooLowMessage(message: string): GuildMemberRegexResult | null {
    const match = /^(?<username>[a-zA-Z0-9_]+) cannot be a Guild Master as they are not VIP+/.exec(message);
    const groups = match?.groups;
    if (!match || !groups || groups.username === undefined) {
      return null;
    }

    const normalizedGroups: GuildMemberRegexResult['groups'] = { username: groups.username };
    return Object.assign(match, { groups: normalizedGroups });
  }

  isGuildRenameMessage(message: string): GuildRenameRegexResult | null {
    const match = /^(?:\[(?<rank>.+)] )?(?<username>[a-zA-Z0-9_]+) renamed the guild to (?<name>.+?)!/.exec(message);
    const groups = match?.groups;
    if (!match || !groups || groups.username === undefined || groups.name === undefined) {
      return null;
    }

    const normalizedGroups: GuildRenameRegexResult['groups'] = {
      rank: groups.rank || null,
      username: groups.username,
      name: groups.name
    };
    return Object.assign(match, { groups: normalizedGroups });
  }

  isGuildDisbandMessage(message: string): GuildMemberWithRankRegexResult | null {
    const match = /^(?:\[(?<rank>.+)] )?(?<username>[a-zA-Z0-9_]+) disbanded the guild./.exec(message);
    const groups = match?.groups;
    if (!match || !groups || groups.username === undefined) {
      return null;
    }

    const normalizedGroups: GuildMemberWithRankRegexResult['groups'] = {
      rank: groups.rank || null,
      username: groups.username
    };
    return Object.assign(match, { groups: normalizedGroups });
  }

  isGuildMemberLowestHighestRankMessage(message: string): GuildMemberLowestHighestRankRegexResult | null {
    const match =
      /^(?:\[(?<rank>.+)] )?(?<username>[a-zA-Z0-9_]+) is already the (?<action>lowest|highest) rank you've created!/.exec(
        message
      );

    const groups = match?.groups;
    const action = groups?.action;
    if (!match || !groups || (action !== 'lowest' && action !== 'highest') || groups.username === undefined) {
      return null;
    }

    const normalizedGroups: GuildMemberLowestHighestRankRegexResult['groups'] = {
      rank: groups.rank || null,
      username: groups.username,
      action
    };
    return Object.assign(match, { groups: normalizedGroups });
  }

  isPlayerNotInGuildMessage(message: string): GuildMemberWithRankRegexResult | null {
    const match = /^You invited (?:\[(?<rank>.+)] )?(?<username>[a-zA-Z0-9_]+) is not in your guild!/.exec(message);

    const groups = match?.groups;
    if (!match || !groups || groups.username === undefined) {
      return null;
    }

    const normalizedGroups: GuildMemberWithRankRegexResult['groups'] = {
      rank: groups.rank || null,
      username: groups.username
    };
    return Object.assign(match, { groups: normalizedGroups });
  }

  isSetRankFailMessage(message: string): SetRankFailRegexResult | null {
    const match = /^I couldn't find a rank by the name of '(?<rank>.+)'!/.exec(message);

    const groups = match?.groups;
    if (!match || !groups || groups.rank === undefined) {
      return null;
    }

    const normalizedGroups: SetRankFailRegexResult['groups'] = { rank: groups.rank };
    return Object.assign(match, { groups: normalizedGroups });
  }

  isGuildMemberJoinRequestMessage(message: string): GuildMemberWithRankRegexResult | null {
    const match = /^(?:\[(?<rank>.+)] )?(?<username>[a-zA-Z0-9_]+) has requested to join the Guild!/.exec(message);

    const groups = match?.groups;
    if (!match || !groups || groups.username === undefined) {
      return null;
    }

    const normalizedGroups: GuildMemberWithRankRegexResult['groups'] = {
      rank: groups.rank || null,
      username: groups.username
    };
    return Object.assign(match, { groups: normalizedGroups });
  }

  isGuildMemberInviteMessage(message: string): GuildMemberWithRankRegexResult | null {
    const match =
      /^You invited (?:\[(?<rank>.+)] )?(?<username>[a-zA-Z0-9_]+) to your guild. They have 5 minutes to accept./.exec(
        message
      );

    const groups = match?.groups;
    if (!match || !groups || groups.username === undefined) {
      return null;
    }

    const normalizedGroups: GuildMemberWithRankRegexResult['groups'] = {
      rank: groups.rank || null,
      username: groups.username
    };
    return Object.assign(match, { groups: normalizedGroups });
  }

  isOfflineGuildMemberInviteMessage(message: string): GuildMemberWithRankRegexResult | null {
    const match =
      /^You sent an offline invite to (?:\[(?<rank>.+)] )?(?<username>[a-zA-Z0-9_]+)! They will have 5 minutes to accept once they come online!/.exec(
        message
      );

    const groups = match?.groups;
    if (!match || !groups || groups.username === undefined) {
      return null;
    }

    const normalizedGroups: GuildMemberWithRankRegexResult['groups'] = {
      rank: groups.rank || null,
      username: groups.username
    };
    return Object.assign(match, { groups: normalizedGroups });
  }

  isFailedGuildMemberInviteMessage(message: string): boolean {
    return (
      (message.includes('is already in another guild!') ||
        message.includes('You cannot invite this player to your guild!') ||
        (message.includes("You've already invited") && message.includes('to your guild! Wait for them to accept!')) ||
        message.includes('is already in your guild!')) &&
      !message.includes(':')
    );
  }

  isGuildMuteTooLongMessage(message: string): boolean {
    return message.includes('You cannot mute someone for more than one month');
  }

  isGuildMemberNotMutedMessage(message: string): boolean {
    return message.includes('This player is not muted!');
  }

  isGuildMemberAlreadyHasRankMessage(message: string): boolean {
    return message.includes('They already have that rank!');
  }

  isGuildMemberAlreadyMutedMessage(message: string): boolean {
    return message.includes('This player is already muted!');
  }

  isGuildFullMessage(message: string): boolean {
    return message.includes('Your guild is full!');
  }
}

export default GuildMessageHandler;
