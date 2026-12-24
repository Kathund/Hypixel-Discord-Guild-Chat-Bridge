import BasePluginConfigOption from './BasePluginConfigOption.ts';
import {
  type DiscordChannelPluginConfigOptionJSON,
  PluginConfigValueType
} from 'Hypixel-Discord-Guild-Chat-Bridge/Types';
import { escapeMarkdown } from 'discord.js';

class DiscordChannelPluginConfigOption extends BasePluginConfigOption<DiscordChannelPluginConfigOptionJSON, string> {
  #minValues: DiscordChannelPluginConfigOptionJSON['minValues'] = null;
  #maxValues: DiscordChannelPluginConfigOptionJSON['maxValues'] = null;

  setMinValues(minValues: DiscordChannelPluginConfigOptionJSON['minValues']): this {
    this.#minValues = minValues;
    return this;
  }

  get minValues(): DiscordChannelPluginConfigOptionJSON['minValues'] {
    return this.#minValues;
  }

  setMaxValues(maxValues: DiscordChannelPluginConfigOptionJSON['maxValues']): this {
    this.#maxValues = maxValues;
    return this;
  }

  get maxValues(): DiscordChannelPluginConfigOptionJSON['maxValues'] {
    return this.#maxValues;
  }

  override toHuman(value: string | undefined): string {
    if (value === undefined) return 'Not set';
    return `<#${value}> (${escapeMarkdown(value)})`;
  }

  override toJSON(): DiscordChannelPluginConfigOptionJSON {
    return {
      name: this.name,
      description: this.description,
      required: this.required,
      type: PluginConfigValueType.DiscordChannel,
      defaultValue: this.defaultValue,
      minValues: this.minValues,
      maxValues: this.maxValues
    };
  }
}

export default DiscordChannelPluginConfigOption;
