import Application from '../../../Application.ts';
import { BaseManager } from 'Hypixel-Discord-Guild-Chat-Bridge/Core';
import type {
  MemberOnlineStateChangeRegexResult,
  MemberWithRankRegexResult,
  MinecraftEventMap,
  MinecraftEventName,
  MinecraftMessageEvent
} from 'Hypixel-Discord-Guild-Chat-Bridge/Types';

class FriendMessageHandler extends BaseManager {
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

    const isIncommingFriendRequestMessage = this.isIncommingFriendRequestMessage(fullMessage);
    if (isIncommingFriendRequestMessage) {
      await publish('minecraftIncommingFriendRequestMessage', isIncommingFriendRequestMessage.groups);
    }

    const isFriendAcceptMessage = this.isFriendAcceptMessage(fullMessage);
    if (isFriendAcceptMessage) {
      await publish('minecraftFriendAcceptMessage', isFriendAcceptMessage.groups);
    }

    const isSelfFriendRemoveMessage = this.isSelfFriendRemoveMessage(fullMessage);
    if (isSelfFriendRemoveMessage) {
      await publish('minecraftFriendRemoveMessage', { ...isSelfFriendRemoveMessage.groups, self: true });
    }

    const isOtherFriendRemoveMessage = this.isOtherFriendRemoveMessage(fullMessage);
    if (isOtherFriendRemoveMessage) {
      await publish('minecraftFriendRemoveMessage', { ...isOtherFriendRemoveMessage.groups, self: false });
    }

    const isBestFriendAddedMessage = this.isBestFriendAddedMessage(fullMessage);
    if (isBestFriendAddedMessage) {
      await publish('minecraftBestFriendAddedMessage', isBestFriendAddedMessage.groups);
    }

    const isBestFriendRemovedMessage = this.isBestFriendRemovedMessage(fullMessage);
    if (isBestFriendRemovedMessage) {
      await publish('minecraftBestFriendRemovedMessage', isBestFriendRemovedMessage.groups);
    }

    const isFriendMemberOnlineStateChangeMessage = this.isFriendMemberOnlineStateChangeMessage(fullMessage);
    if (isFriendMemberOnlineStateChangeMessage) {
      await publish('minecraftFriendMemberOnlineStateChangeMessage', isFriendMemberOnlineStateChangeMessage.groups);
    }
  }

  isIncommingFriendRequestMessage(message: string): MemberWithRankRegexResult | null {
    const match =
      /^Friend request from (?:\[(?<rank>.+)] )?(?<username>[a-zA-Z0-9_]+)\n\[ACCEPT\] - \[DENY\] - \[BLOCK\]*/.exec(
        message
      );
    const groups = match?.groups;
    if (!match || !groups || groups.username === undefined) {
      return null;
    }

    const normalizedGroups: MemberWithRankRegexResult['groups'] = {
      rank: groups.rank || null,
      username: groups.username
    };
    return Object.assign(match, { groups: normalizedGroups });
  }

  isFriendAcceptMessage(message: string): MemberWithRankRegexResult | null {
    const match = /^You are now friends with (?:\[(?<rank>.+)] )?(?<username>[a-zA-Z0-9_]+)/.exec(message);
    const groups = match?.groups;
    if (!match || !groups || groups.username === undefined) {
      return null;
    }

    const normalizedGroups: MemberWithRankRegexResult['groups'] = {
      rank: groups.rank || null,
      username: groups.username
    };
    return Object.assign(match, { groups: normalizedGroups });
  }

  isSelfFriendRemoveMessage(message: string): MemberWithRankRegexResult | null {
    const match = /^You removed (?:\[(?<rank>.+)] )?(?<username>[a-zA-Z0-9_]+) from your friends list!/.exec(message);
    const groups = match?.groups;
    if (!match || !groups || groups.username === undefined) {
      return null;
    }

    const normalizedGroups: MemberWithRankRegexResult['groups'] = {
      rank: groups.rank || null,
      username: groups.username
    };
    return Object.assign(match, { groups: normalizedGroups });
  }

  isOtherFriendRemoveMessage(message: string): MemberWithRankRegexResult | null {
    const match = /^(?:\[(?<rank>.+)] )?(?<username>[a-zA-Z0-9_]+) removed you from their friends list!/.exec(message);
    const groups = match?.groups;
    if (!match || !groups || groups.username === undefined) {
      return null;
    }

    const normalizedGroups: MemberWithRankRegexResult['groups'] = {
      rank: groups.rank || null,
      username: groups.username
    };
    return Object.assign(match, { groups: normalizedGroups });
  }

  isBestFriendAddedMessage(message: string): MemberWithRankRegexResult | null {
    const match = /^(?:\[(?<rank>.+)] )?(?<username>[a-zA-Z0-9_]+) is now a best friend!/.exec(message);
    const groups = match?.groups;
    if (!match || !groups || groups.username === undefined) {
      return null;
    }

    const normalizedGroups: MemberWithRankRegexResult['groups'] = {
      rank: groups.rank || null,
      username: groups.username
    };
    return Object.assign(match, { groups: normalizedGroups });
  }

  isBestFriendRemovedMessage(message: string): MemberWithRankRegexResult | null {
    const match = /^(?:\[(?<rank>.+)] )?(?<username>[a-zA-Z0-9_]+) is no longer a best friend!/.exec(message);
    const groups = match?.groups;
    if (!match || !groups || groups.username === undefined) {
      return null;
    }

    const normalizedGroups: MemberWithRankRegexResult['groups'] = {
      rank: groups.rank || null,
      username: groups.username
    };
    return Object.assign(match, { groups: normalizedGroups });
  }

  isFriendMemberOnlineStateChangeMessage(message: string): MemberOnlineStateChangeRegexResult | null {
    const match = /^Friend > (?<username>\S+) (?<action>joined|left)./.exec(message);
    const groups = match?.groups;
    const action = groups?.action;
    if (!match || !groups || (action !== 'joined' && action !== 'left') || groups.username === undefined) {
      return null;
    }

    const normalizedGroups: MemberOnlineStateChangeRegexResult['groups'] = { username: groups.username, action };
    return Object.assign(match, { groups: normalizedGroups });
  }
}

export default FriendMessageHandler;
