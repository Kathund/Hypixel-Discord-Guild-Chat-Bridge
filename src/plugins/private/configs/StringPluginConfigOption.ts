import BasePluginConfigOption from './BasePluginConfigOption.ts';
import { PluginConfigValueType, type StringPluginConfigOptionJSON } from 'Hypixel-Discord-Guild-Chat-Bridge/Types';
import { escapeMarkdown } from 'discord.js';

class StringPluginConfigOption extends BasePluginConfigOption<StringPluginConfigOptionJSON, string> {
  #minLength: StringPluginConfigOptionJSON['minLength'] = null;
  #maxLength: StringPluginConfigOptionJSON['maxLength'] = null;

  setMinLength(minLength: StringPluginConfigOptionJSON['minLength']): this {
    this.#minLength = minLength;
    return this;
  }

  get minLength(): StringPluginConfigOptionJSON['minLength'] {
    return this.#minLength;
  }

  setMaxLength(maxLength: StringPluginConfigOptionJSON['maxLength']): this {
    this.#maxLength = maxLength;
    return this;
  }

  get maxLength(): StringPluginConfigOptionJSON['maxLength'] {
    return this.#maxLength;
  }

  override toHuman(value: string | undefined): string {
    if (value === undefined) return 'Not set';
    return escapeMarkdown(value || '(empty string)');
  }

  override toJSON(): StringPluginConfigOptionJSON {
    return {
      name: this.name,
      description: this.description,
      required: this.required,
      type: PluginConfigValueType.String,
      defaultValue: this.defaultValue,
      minLength: this.minLength,
      maxLength: this.maxLength
    };
  }
}

export default StringPluginConfigOption;
