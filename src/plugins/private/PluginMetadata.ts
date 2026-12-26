import PluginConfigBuilder from './configs/PluginConfigBuilder.ts';
import { HypixelDiscordGuildChatBridgeError } from 'Hypixel-Discord-Guild-Chat-Bridge/Core';
import { convertDevDataToName, getDevData, toCamelCase } from 'Hypixel-Discord-Guild-Chat-Bridge/Utils';
import type { PluginMetadataJSON } from 'Hypixel-Discord-Guild-Chat-Bridge/Types';

class PluginMetadata {
  #name: PluginMetadataJSON['name'] | null = null;
  #author: PluginMetadataJSON['author'] | null = null;
  #description: PluginMetadataJSON['description'] | null = null;
  #version: PluginMetadataJSON['version'] = null;
  #link: PluginMetadataJSON['link'] = null;
  #config: PluginConfigBuilder | null = null;
  #enabledByDefault: PluginMetadataJSON['enabledByDefault'] = false;
  #canBeDisabled: PluginMetadataJSON['canBeDisabled'] = true;

  setName(name: PluginMetadataJSON['name']): this {
    this.#name = name;
    return this;
  }

  get name(): PluginMetadataJSON['name'] {
    if (this.#name === null) throw new HypixelDiscordGuildChatBridgeError('Missing Plugin Name');
    return this.#name;
  }

  get id(): PluginMetadataJSON['id'] {
    return toCamelCase(this.name);
  }

  setAuthor(author: PluginMetadataJSON['author']): this {
    this.#author = author;
    return this;
  }

  get author(): PluginMetadataJSON['author'] {
    if (this.#author === null) throw new HypixelDiscordGuildChatBridgeError('Missing Plugin Author');
    return this.#author;
  }

  get humanAuthorName(): string {
    return convertDevDataToName(getDevData(this.author));
  }

  setDescription(description: PluginMetadataJSON['description'] | null = null): this {
    this.#description = description;
    return this;
  }

  get description(): PluginMetadataJSON['description'] {
    return this.#description ?? 'No description provided.';
  }

  setVersion(version: PluginMetadataJSON['version']): this {
    this.#version = version;
    return this;
  }

  get version(): PluginMetadataJSON['version'] {
    return this.#version;
  }

  setlink(link: PluginMetadataJSON['link']): this {
    this.#link = link;
    return this;
  }

  get link(): PluginMetadataJSON['link'] {
    return this.#link;
  }

  setConfig(input: PluginConfigBuilder | ((builder: PluginConfigBuilder) => PluginConfigBuilder) | null): this {
    if (input === null) this.#config = null;
    else this.#config = input instanceof PluginConfigBuilder ? input : input(new PluginConfigBuilder());
    return this;
  }

  get config(): PluginMetadataJSON['config'] {
    return this.#config?.options ?? null;
  }

  setEnabledByDefault(enabledByDefault: PluginMetadataJSON['enabledByDefault']): this {
    this.#enabledByDefault = enabledByDefault;
    return this;
  }

  get enabledByDefault(): PluginMetadataJSON['enabledByDefault'] {
    return this.#enabledByDefault;
  }

  setCanBeDisabled(canBeDisabled: PluginMetadataJSON['canBeDisabled']): this {
    this.#canBeDisabled = canBeDisabled;
    return this;
  }

  get canBeDisabled(): PluginMetadataJSON['canBeDisabled'] {
    return this.#canBeDisabled;
  }

  toHuman(name: string, value: string | boolean | undefined): string {
    if (!this.#config) throw new HypixelDiscordGuildChatBridgeError('Plugin config is not initialized');
    return this.#config.toHuman(name, value);
  }

  toJSON(isInbuilt: boolean = false): PluginMetadataJSON {
    return {
      name: this.name,
      id: this.id,
      author: this.author,
      description: this.description,
      version: this.version,
      link: this.link,
      config: this.config,
      enabledByDefault: isInbuilt ? this.enabledByDefault : false,
      canBeDisabled: isInbuilt ? this.canBeDisabled : true
    };
  }
}

export default PluginMetadata;
