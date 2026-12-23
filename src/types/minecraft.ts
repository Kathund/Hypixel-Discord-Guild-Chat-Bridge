import type RawRequestData from 'hypixel-api-reborn/dist/Private/RawRequestData.js';
import type { Client } from 'minecraft-protocol';
import type { MinecraftManager } from 'Hypixel-Discord-Guild-Chat-Bridge/Minecraft';
import type {
  SkyBlockProfile,
  SkyBlockProfileName,
  SkyblockProfileWithMe,
  WithSelectedProfile
} from 'hypixel-api-reborn';

export type MinecraftManagerWithBot = MinecraftManager & { bot: Client };

export enum ResourcePackResult {
  SuccessfullyLoaded = 0,
  Declined = 1,
  FailedDownload = 2,
  Accepted = 3
}

export interface SelectedProfileData {
  username: string;
  rawUsername: string;
  uuid: string;
  profile: SkyblockProfileWithMe;
  profiles: WithSelectedProfile<Map<SkyBlockProfileName | 'UNKNOWN', SkyBlockProfile>>;
  raw: RawRequestData<any>;
}

export type MemberRegexResult = Omit<RegExpExecArray, 'groups'> & { groups: { username: string } };

export type MemberWithRankRegexResult = MemberRegexResult & { groups: { rank: string | null } };

export type GuildMessageRegexResult = MemberWithRankRegexResult & {
  groups: { channel: 'Guild' | 'Officer'; guildRank: string | null; message: string };
};

export type MemberOnlineStateChangeRegexResult = MemberRegexResult & { groups: { action: 'joined' | 'left' } };

export type GuildMemberKickedRegexResult = MemberWithRankRegexResult & { groups: { kickedBy: string } };

export type GuildMemberRankChangeRegexResult = MemberWithRankRegexResult & {
  groups: { action: 'promoted' | 'demoted'; oldRank: string; newRank: string };
};

export type GuildChatMutedRegexResult = MemberWithRankRegexResult & { groups: { duration: string } };

export type GuildMemberMutedRegexResult = GuildChatMutedRegexResult & {
  groups: { mutedRank: string | null; mutedUsername: string };
};

export type GuildMemberUnmutedRegexResult = Omit<GuildMemberMutedRegexResult, 'groups'> & {
  groups: Omit<GuildMemberMutedRegexResult['groups'], 'duration'>;
};

export type GuildMasterTransferRegexResult = MemberWithRankRegexResult & {
  groups: { newRank: string | null; newUsername: string };
};

export type GuildRenameRegexResult = MemberWithRankRegexResult & { groups: { name: string } };

export type GuildMemberLowestHighestRankRegexResult = MemberWithRankRegexResult & {
  groups: { action: 'lowest' | 'highest' };
};

export type InvalidUsageRegexResult = Omit<RegExpExecArray, 'groups'> & { groups: { correct: string } };

export type SetRankFailRegexResult = Omit<RegExpExecArray, 'groups'> & { groups: { rank: string } };

export interface MinecraftMessageEvent {
  fullMessage: string;
  coloredMessage: string;
}

export interface MinecraftMessageEventWithUsername extends MinecraftMessageEvent {
  username: string;
}

export interface MinecraftMessageEventWithRank extends MinecraftMessageEventWithUsername {
  rank: string | null;
}

export interface MinecraftGuildMessageEvent extends MinecraftMessageEventWithRank {
  channel: 'Guild';
  guildRank: string | null;
  message: string;
}

export interface MinecraftOfficerMessageEvent extends Omit<MinecraftGuildMessageEvent, 'channel'> {
  channel: 'Officer';
}

export interface MinecraftMemberOnlineStateChangeEvent extends MinecraftMessageEventWithUsername {
  action: 'joined' | 'left';
}

export interface MinecraftGuildMemberKickedEvent extends MinecraftMessageEventWithRank {
  kickedBy: string;
}

export interface MinecraftGuildMemberRankChangeEvent extends MinecraftMessageEventWithRank {
  action: 'promoted' | 'demoted';
  oldRank: string;
  newRank: string;
}

export interface MinecraftGuildChatMutedEvent extends MinecraftMessageEventWithRank {
  duration: string;
}

export interface MinecraftGuildMemberMutedEvent extends MinecraftGuildChatMutedEvent {
  mutedRank: string | null;
  mutedUsername: string;
}

export type MinecraftGuildMemberUnmutedEvent = Omit<MinecraftGuildMemberMutedEvent, 'duration'>;

export interface MinecraftGuildMasterTransferEvent extends MinecraftMessageEventWithRank {
  newRank: string | null;
  newUsername: string;
}

export interface MinecraftGuildRenameEvent extends MinecraftMessageEventWithRank {
  name: string;
}

export interface MinecraftGuildMemberLowestHighestRankEvent extends MinecraftMessageEventWithRank {
  action: 'lowest' | 'highest';
}

export interface MinecraftInvalidUsageMessageEvent extends MinecraftMessageEvent {
  correct: string;
}

export interface MinecraftSetRankFailMessageEvent extends MinecraftMessageEvent {
  rank: string;
}

export interface MinecraftFriendRemoveEvent extends MinecraftMessageEventWithRank {
  self: boolean;
}

export interface MinecraftEventMap {
  minecraftMessage: MinecraftMessageEvent;
  minecraftNoPermissionMessage: MinecraftMessageEvent;
  minecraftRepeatMessage: MinecraftMessageEvent;
  minecraftPlayerNotFoundMessage: MinecraftMessageEventWithUsername;
  minecraftInvalidUsageMessage: MinecraftInvalidUsageMessageEvent;
  minecraftGuildMessage: MinecraftGuildMessageEvent;
  minecraftOfficerMessage: MinecraftOfficerMessageEvent;
  minecraftGuildMemberOnlineStateChangeMessage: MinecraftMemberOnlineStateChangeEvent;
  minecraftGuildMemberLeftMessage: MinecraftMessageEventWithRank;
  minecraftGuildMemberKickedMessage: MinecraftGuildMemberKickedEvent;
  minecraftGuildMemberJoinedMessage: MinecraftMessageEventWithRank;
  minecraftGuildMemberRankChangeMessage: MinecraftGuildMemberRankChangeEvent;
  minecraftGuildChatMutedMessage: MinecraftGuildChatMutedEvent;
  minecraftGuildChatUnmutedMessage: MinecraftMessageEventWithRank;
  minecraftGuildMemberMutedMessage: MinecraftGuildMemberMutedEvent;
  minecraftGuildMemberUnmutedMessage: MinecraftGuildMemberUnmutedEvent;
  minecraftGuildMasterTransferMessage: MinecraftGuildMasterTransferEvent;
  minecraftGuildMasterTransferRankTooLowMessage: MinecraftMessageEventWithUsername;
  minecraftGuildRenameMessage: MinecraftGuildRenameEvent;
  minecraftGuildDisbandMessage: MinecraftMessageEventWithRank;
  minecraftGuildMemberLowestHighestRankMessage: MinecraftGuildMemberLowestHighestRankEvent;
  minecraftPlayerNotInGuildMessage: MinecraftMessageEventWithRank;
  minecraftSetRankFailMessage: MinecraftSetRankFailMessageEvent;
  minecraftGuildMemberJoinRequestMessage: MinecraftMessageEventWithRank;
  minecraftGuildMemberInviteMessage: MinecraftMessageEventWithRank;
  minecraftOfflineGuildMemberInviteMessage: MinecraftMessageEventWithRank;
  minecraftFailedGuildMemberInviteMessage: MinecraftMessageEvent;
  minecraftGuildMuteTooLongMessage: MinecraftMessageEvent;
  minecraftGuildMemberNotMutedMessage: MinecraftMessageEvent;
  minecraftGuildMemberAlreadyHasrankMessage: MinecraftMessageEvent;
  minecraftGuildMemberAlreadyMutedMessage: MinecraftMessageEvent;
  minecraftGuildFullMessage: MinecraftMessageEvent;
  minecraftIncommingFriendRequestMessage: MinecraftMessageEventWithRank;
  minecraftFriendAcceptMessage: MinecraftMessageEventWithRank;
  minecraftFriendRemoveMessage: MinecraftFriendRemoveEvent;
  minecraftBestFriendAddedMessage: MinecraftMessageEventWithRank;
  minecraftBestFriendRemovedMessage: MinecraftMessageEventWithRank;
  minecraftFriendMemberOnlineStateChangeMessage: MinecraftMemberOnlineStateChangeEvent;
}
export type MinecraftEventName = keyof MinecraftEventMap;
