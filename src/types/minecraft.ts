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
