import { HypixelDiscordGuildChatBridgeError } from 'Hypixel-Discord-Guild-Chat-Bridge/Core';
import { PluginConfigValueType } from 'Hypixel-Discord-Guild-Chat-Bridge/Types';
import type Application from '../../../Application.ts';
import type PluginMetadata from '../PluginMetadata.ts';

class PluginConfigManager {
  constructor(
    private readonly application: Application,
    private readonly metadata: PluginMetadata
  ) {}

  getBooleanOption(key: string, required?: true): boolean;
  getBooleanOption(key: string, required: false): boolean | undefined;
  getBooleanOption(key: string, required: boolean = true): boolean | undefined {
    const value = this.getOptionValue(key, PluginConfigValueType.Boolean, required);
    if (value !== undefined && typeof value !== 'boolean') {
      throw new HypixelDiscordGuildChatBridgeError(`Invalid boolean value for plugin config option "${key}"`);
    }
    return value;
  }

  getStringOption(key: string, required?: true): string;
  getStringOption(key: string, required: false): string | undefined;
  getStringOption(key: string, required: boolean = true): string | undefined {
    const value = this.getOptionValue(key, PluginConfigValueType.String, required);
    if (value !== undefined && typeof value !== 'string') {
      throw new HypixelDiscordGuildChatBridgeError(`Invalid string value for plugin config option "${key}"`);
    }
    return value;
  }

  getDiscordChannelOption(key: string, required?: true): string;
  getDiscordChannelOption(key: string, required: false): string | undefined;
  getDiscordChannelOption(key: string, required: boolean = true): string | undefined {
    const value = this.getOptionValue(key, PluginConfigValueType.DiscordChannel, required);
    if (value !== undefined && typeof value !== 'string') {
      throw new HypixelDiscordGuildChatBridgeError(`Invalid string value for plugin config option "${key}"`);
    }
    return value;
  }

  getDiscordUserOption(key: string, required?: true): string;
  getDiscordUserOption(key: string, required: false): string | undefined;
  getDiscordUserOption(key: string, required: boolean = true): string | undefined {
    const value = this.getOptionValue(key, PluginConfigValueType.DiscordUser, required);
    if (value !== undefined && typeof value !== 'string') {
      throw new HypixelDiscordGuildChatBridgeError(`Invalid string value for plugin config option "${key}"`);
    }
    return value;
  }

  private getOptionValue(key: string, type: PluginConfigValueType, required: boolean): string | boolean | undefined {
    const option = this.metadata.config?.find((configOption) => configOption.name === key);
    if (!option) throw new HypixelDiscordGuildChatBridgeError(`Unknown plugin config option "${key}"`);
    if (option.type !== type) {
      throw new HypixelDiscordGuildChatBridgeError(
        `Plugin config option "${key}" is not of the requested type "${PluginConfigValueType[type]}"`
      );
    }

    const value = this.application.database.getPluginConfigValue(this.metadata.id, option);
    if ((required || option.required) && (value === undefined || value === '')) {
      throw new HypixelDiscordGuildChatBridgeError(`Required plugin config option "${key}" has not been configured`);
    }
    return value;
  }
}

export default PluginConfigManager;
