import { HypixelDiscordGuildChatBridgeError } from 'Hypixel-Discord-Guild-Chat-Bridge/Core';
import type { BasePluginConfigOptionJSON } from 'Hypixel-Discord-Guild-Chat-Bridge/Types';

abstract class BasePluginConfigOption<
  JSON extends BasePluginConfigOptionJSON = BasePluginConfigOptionJSON,
  Value extends string | boolean = string | boolean
> {
  #name: BasePluginConfigOptionJSON['name'] | null = null;
  #description: BasePluginConfigOptionJSON['description'] | null = null;
  #required: BasePluginConfigOptionJSON['required'] = false;
  #defaultValue: Value | null = null;

  setName(name: BasePluginConfigOptionJSON['name']): this {
    this.#name = name;
    return this;
  }

  get name(): BasePluginConfigOptionJSON['name'] {
    if (this.#name === null) throw new HypixelDiscordGuildChatBridgeError('Missing Plugin Config Option Name');
    return this.#name;
  }

  setDescription(description: BasePluginConfigOptionJSON['description'] | null = null): this {
    this.#description = description;
    return this;
  }

  get description(): BasePluginConfigOptionJSON['description'] {
    return this.#description ?? 'No description provided.';
  }

  setRequired(required: BasePluginConfigOptionJSON['required'] = true): this {
    this.#required = required;
    return this;
  }

  get required(): BasePluginConfigOptionJSON['required'] {
    return this.#required;
  }

  setDefaultValue(value: Value | null): this {
    this.#defaultValue = value;
    return this;
  }

  get defaultValue(): Value | null {
    return this.#defaultValue;
  }

  abstract toHuman(value: Value | undefined): string;
  abstract toJSON(): JSON;
}

export default BasePluginConfigOption;
