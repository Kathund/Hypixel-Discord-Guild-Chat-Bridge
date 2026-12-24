import BooleanPluginConfigOption from './BooleanPluginConfigOption.ts';
import DiscordChannelPluginConfigOption from './DiscordChannelPluginConfigOption.ts';
import DiscordUserPluginConfigOption from './DiscordUserPluginConfigOption.ts';
import StringPluginConfigOption from './StringPluginConfigOption.ts';
import { HypixelDiscordGuildChatBridgeError } from 'Hypixel-Discord-Guild-Chat-Bridge/Core';
import type BasePluginConfigOption from './BasePluginConfigOption.ts';
import type { PluginConfigOptionJSON } from 'Hypixel-Discord-Guild-Chat-Bridge/Types';

class PluginConfigBuilder {
  #options: BasePluginConfigOption<PluginConfigOptionJSON>[] = [];

  addStringOption(
    input: StringPluginConfigOption | ((builder: StringPluginConfigOption) => StringPluginConfigOption)
  ): this {
    this.#options.push(input instanceof StringPluginConfigOption ? input : input(new StringPluginConfigOption()));
    return this;
  }

  addBooleanOption(
    input: BooleanPluginConfigOption | ((builder: BooleanPluginConfigOption) => BooleanPluginConfigOption)
  ): this {
    this.#options.push(input instanceof BooleanPluginConfigOption ? input : input(new BooleanPluginConfigOption()));
    return this;
  }

  addDiscordChannelOption(
    input:
      | DiscordChannelPluginConfigOption
      | ((builder: DiscordChannelPluginConfigOption) => DiscordChannelPluginConfigOption)
  ): this {
    this.#options.push(
      input instanceof DiscordChannelPluginConfigOption ? input : input(new DiscordChannelPluginConfigOption())
    );
    return this;
  }

  addDiscordUserOption(
    input: DiscordUserPluginConfigOption | ((builder: DiscordUserPluginConfigOption) => DiscordUserPluginConfigOption)
  ): this {
    this.#options.push(
      input instanceof DiscordUserPluginConfigOption ? input : input(new DiscordUserPluginConfigOption())
    );
    return this;
  }

  get options(): PluginConfigOptionJSON[] {
    return this.#options.map((option) => option.toJSON());
  }

  toHuman(name: string, value: string | boolean | undefined): string {
    const option = this.#options.find((configOption) => configOption.name === name);
    if (!option) throw new HypixelDiscordGuildChatBridgeError(`Unknown plugin config option "${name}"`);
    return option.toHuman(value);
  }
}

export default PluginConfigBuilder;
