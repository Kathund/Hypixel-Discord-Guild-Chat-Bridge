import BasePluginConfigOption from './BasePluginConfigOption.ts';
import { type DiscordUserPluginConfigOptionJSON, PluginConfigValueType } from 'Hypixel-Discord-Guild-Chat-Bridge/Types';
import { escapeMarkdown } from 'discord.js';

class DiscordUserPluginConfigOption extends BasePluginConfigOption<DiscordUserPluginConfigOptionJSON, string> {
  #minValues: DiscordUserPluginConfigOptionJSON['minValues'] = null;
  #maxValues: DiscordUserPluginConfigOptionJSON['maxValues'] = null;

  setMinValues(minValues: DiscordUserPluginConfigOptionJSON['minValues']): this {
    this.#minValues = minValues;
    return this;
  }

  get minValues(): DiscordUserPluginConfigOptionJSON['minValues'] {
    return this.#minValues;
  }

  setMaxValues(maxValues: DiscordUserPluginConfigOptionJSON['maxValues']): this {
    this.#maxValues = maxValues;
    return this;
  }

  get maxValues(): DiscordUserPluginConfigOptionJSON['maxValues'] {
    return this.#maxValues;
  }

  override toHuman(value: string | undefined): string {
    if (value === undefined) return 'Not set';
    return `<@${value}> (${escapeMarkdown(value)})`;
  }

  override toJSON(): DiscordUserPluginConfigOptionJSON {
    return {
      name: this.name,
      description: this.description,
      required: this.required,
      type: PluginConfigValueType.DiscordUser,
      defaultValue: this.defaultValue,
      minValues: this.minValues,
      maxValues: this.maxValues
    };
  }
}

export default DiscordUserPluginConfigOption;
