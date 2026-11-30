import type MinecraftManager from '../minecraft/MinecraftManager.ts';
import type RawRequestData from 'hypixel-api-reborn/dist/Private/RawRequestData.js';
import type { Client } from 'minecraft-protocol';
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

export type GuildMemberRegexResult = Omit<RegExpExecArray, 'groups'> & { groups: { username: string } };

export type GuildMessageRegexResult = GuildMemberRegexResult & {
  groups: { channel: 'Guild' | 'Officer'; rank: string | null; guildRank: string | null; message: string };
};

export type GuildMemberOnlineStateRegexResult = GuildMemberRegexResult & { groups: { action: 'Joined' | 'Left' } };

export type GuildMemberKickedRegexResult = GuildMemberRegexResult & { groups: { kickedBy: string } };

export type GuildMemberRankChangeResult = GuildMemberRegexResult & {
  groups: { rank: string | null; action: 'promoted' | 'demoted'; oldRank: string; newRank: string };
};

export interface MinecraftMessageEvent {
  fullMessage: string;
  coloredMessage: string;
}

export interface MinecraftMessageEventWithUsername extends MinecraftMessageEvent {
  username: string;
}

export interface MinecraftGuildMessageEvent extends MinecraftMessageEventWithUsername {
  channel: 'Guild';
  rank: string | null;
  guildRank: string | null;
  message: string;
}

export interface MinecraftOfficerMessageEvent extends Omit<MinecraftGuildMessageEvent, 'channel'> {
  channel: 'Officer';
}

export interface MinecraftGuildMemberOnlineStateChangeEvent extends MinecraftMessageEventWithUsername {
  action: 'Joined' | 'Left';
}

export interface MinecraftGuildMemberKickedEvent extends MinecraftMessageEventWithUsername {
  kickedBy: string;
}

export interface MinecraftGuildMemberRankChangeEvent extends MinecraftMessageEventWithUsername {
  rank: string | null;
  action: 'promoted' | 'demoted';
  oldRank: string;
  newRank: string;
}

export interface MinecraftEventMap {
  minecraftMessage: MinecraftMessageEvent;
  minecraftGuildMessage: MinecraftGuildMessageEvent;
  minecraftOfficerMessage: MinecraftOfficerMessageEvent;
  minecraftGuildMemberOnlineStateChange: MinecraftGuildMemberOnlineStateChangeEvent;
  minecraftGuildMemberLeft: MinecraftMessageEventWithUsername;
  minecraftGuildMemberKicked: MinecraftGuildMemberKickedEvent;
  minecraftGuildMemberJoined: MinecraftMessageEventWithUsername;
  minecraftGuildMemberRankChange: MinecraftGuildMemberRankChangeEvent;
}
