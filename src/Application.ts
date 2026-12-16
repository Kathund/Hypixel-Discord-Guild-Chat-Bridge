import CacheHandler from './private/CacheHandler.ts';
import DatabaseManager from './database/DatabaseManager.ts';
import DiscordManager from './discord/DiscordManager.ts';
import EventBus, { eventBus } from './private/events/EventBus.ts';
import HypixelDiscordGuildChatBridgeError from './private/error.ts';
import MinecraftManager from './minecraft/MinecraftManager.ts';
import MowojangAPI from './private/MowojangAPI.ts';
import PluginManager from './plugins/PluginManager.ts';
import ScriptManager from './scripts/ScriptManager.ts';
import axios, { AxiosHeaders, type AxiosRequestConfig, type AxiosResponse } from 'axios';
import messages from './messages.json' with { type: 'json' };
import packageJson from '../package.json' with { type: 'json' };
import { CommonDevs } from './private/constants.ts';
import { canSendMessages } from './utils/discordUtils.ts';
import { execSync } from 'node:child_process';
import { getErrorTypeName, getFullErrorEmbed } from './utils/errorUtils.ts';
import { getGuild } from './utils/hypixelUtils.ts';
import type { Config } from './types/config.ts';
import type { EmbedHelperField } from './types/discord.ts';
import type { Guild } from 'hypixel-api-reborn';
import type { LifecycleState } from './types/misc.ts';
import type { MaintainerDevData, RuntimeInformation, ValidErrors } from './types/application.ts';
import type { MowojangProfile } from 'mowojang';

class Application {
  static readonly package: typeof packageJson = packageJson;
  static readonly messages: typeof messages;
  static readonly runtimeInformation = Object.freeze({ commit: this.getGitCommit(), dirty: this.getGitDirty() });
  static readonly eventBus: EventBus = eventBus;
  private extensionsLoaded: boolean = false;
  private state: LifecycleState = 'idle';
  readonly database: DatabaseManager;
  readonly discord: DiscordManager;
  readonly minecraft: MinecraftManager;
  readonly pluginManager: PluginManager;
  readonly scripts: ScriptManager;
  static readonly cache: CacheHandler = new CacheHandler();
  botGuild?: Guild;
  botGuildMembers?: MowojangProfile[];
  constructor(readonly config: Config) {
    this.database = new DatabaseManager(this);
    this.discord = new DiscordManager(this);
    this.minecraft = new MinecraftManager(this);
    this.pluginManager = new PluginManager(this);
    this.scripts = new ScriptManager(this);
  }

  async start(): Promise<void> {
    if (this.state === 'running' || this.state === 'starting') return;
    if (this.state === 'stopping') throw new Error('Application is still stopping');
    this.state = 'starting';
    try {
      await this.database.start();
      if (!this.extensionsLoaded) {
        await Promise.all([
          this.discord.buttonHandler.loadElements(),
          this.discord.contextMenuHandler.loadElements(),
          this.discord.commandHandler.loadElements(),
          this.discord.modalHandler.loadElements(),
          this.discord.stringSelectMenuHandler.loadElements(),
          this.discord.userSelectMenuHandler.loadElements(),
          this.scripts.loadElements()
        ]);
        await this.pluginManager.loadElements();
        this.extensionsLoaded = true;
      }
      await this.discord.start();
      await this.minecraft.start();
      await this.scripts.start();
      await this.pluginManager.start();
      this.state = 'running';
    } catch (error: unknown) {
      try {
        await this.stop();
      } catch (shutdownError: unknown) {
        console.error(shutdownError);
      }
      throw error;
    }
  }

  async stop(): Promise<void> {
    if (this.state === 'stopping' || this.state === 'idle') return;
    this.state = 'stopping';
    const errors: unknown[] = [];
    for (const stop of [
      () => this.pluginManager.stop(),
      () => this.scripts.stop(),
      () => this.discord.stop(),
      () => this.minecraft.stop(),
      () => this.database.stop()
    ]) {
      try {
        await stop();
      } catch (error: unknown) {
        errors.push(error);
      }
    }
    this.state = 'idle';
    if (errors.length > 0) throw new AggregateError(errors, 'Application shutdown failed.');
  }

  static async cachedRequest<T>(key: string, load: () => Promise<T>): Promise<T> {
    const hit = this.cache.get<{ value: T }>(key);
    if (hit) return hit.value;
    const value = await load();
    this.cache.set(key, { value });
    return value;
  }

  static async request<T>(url: string, config: AxiosRequestConfig = {}): Promise<AxiosResponse<T>> {
    const headers = new AxiosHeaders(config.headers as AxiosHeaders | undefined);
    if (!headers.has('User-Agent')) headers.set('User-Agent', this.getUserAgent());
    return await axios.request<T>({ ...config, url, method: config.method ?? 'GET', headers });
  }

  async logError(error: ValidErrors, extraData: EmbedHelperField[] = []) {
    console.error(error);
    if (!this.discord.isClientOnline()) return;

    try {
      const channel = await this.discord.getChannel('errorLog');
      if (channel === null || !channel.isSendable()) {
        throw new HypixelDiscordGuildChatBridgeError('Error logs channel could not be found');
      }
      const hasPermission = await canSendMessages(channel);
      if (!hasPermission) return;
      await channel.send({
        content:
          getErrorTypeName(error) === 'Generic Error'
            ? Object.values(CommonDevs)
                .filter((dev): dev is MaintainerDevData => dev.type === 'Maintainer')
                .map(({ discord }) => `<@${discord.id}>`)
                .join('')
            : '',
        embeds: [getFullErrorEmbed(error, extraData)]
      });
    } catch (error) {
      console.error(error);
    }
  }

  private static getGitCommit(): RuntimeInformation['commit'] {
    try {
      return process.env.GIT_COMMIT ?? execSync('git rev-parse HEAD', { encoding: 'utf8' }).trim();
    } catch (error) {
      console.error(error);
      return 'UNKNOWN';
    }
  }

  private static getGitDirty(): RuntimeInformation['dirty'] {
    try {
      return process.env.GIT_DIRTY !== undefined
        ? process.env.GIT_DIRTY === 'true'
        : execSync('git status --porcelain', { encoding: 'utf8' }).trim().length > 0;
    } catch (error) {
      console.error(error);
      return false;
    }
  }

  static get startTime(): RuntimeInformation['startTime'] {
    return Math.floor(Date.now() / 1000) - Math.floor(process.uptime());
  }

  static getRuntimeInformation(): RuntimeInformation {
    return { commit: this.runtimeInformation.commit, dirty: this.runtimeInformation.dirty, startTime: this.startTime };
  }

  static getUserAgent() {
    return `${this.package.name}/git:${this.runtimeInformation.commit} (github:Kathund/Hypixel-Discord-Guild-Chat-Bridge)`;
  }

  async getBotGuild(): Promise<Guild> {
    if (!this.minecraft.hasBot()) {
      throw new HypixelDiscordGuildChatBridgeError(Application.messages.minecraftBotOffline);
    }
    this.botGuild = await getGuild('player', this.minecraft.bot.username).then((guild) => {
      if (guild === null) throw new HypixelDiscordGuildChatBridgeError('In game Hypixel Guild not found.');
      return guild;
    });
    this.botGuildMembers = await MowojangAPI.getProfiles(this.botGuild.members.map((member) => member.uuid)).then(
      (data) => {
        if (data.data === null) return undefined;
        return data.data;
      }
    );
    return this.botGuild;
  }
}

export default Application;
