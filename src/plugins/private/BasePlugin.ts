import PluginConfigManager from './configs/PluginConfigManager.ts';
import { BaseManager } from 'Hypixel-Discord-Guild-Chat-Bridge/Core';
import type Application from '../../Application.ts';
import type PluginMetadata from './PluginMetadata.ts';
import type { BaseScript, ScriptManager } from 'Hypixel-Discord-Guild-Chat-Bridge/Scripts';
import type { ContextMenuCommandInteraction } from 'discord.js';
import type {
  DiscordButton,
  DiscordCommand,
  DiscordContextMenu,
  DiscordModal,
  DiscordStringSelectMenu,
  DiscordUserSelectMenu
} from 'Hypixel-Discord-Guild-Chat-Bridge/Discord';
import type { DiscordManagerWithClient, WithPlugin } from 'Hypixel-Discord-Guild-Chat-Bridge/Types';
import type { FullDatabasePlugin } from 'Hypixel-Discord-Guild-Chat-Bridge/Database';

abstract class BasePlugin<Plugin extends BasePlugin<Plugin>> extends BaseManager {
  abstract readonly metadata: PluginMetadata;
  #config: PluginConfigManager<Plugin> | undefined;
  constructor(readonly application: Application) {
    super();
  }

  get config(): PluginConfigManager<Plugin> {
    this.#config ??= new PluginConfigManager<Plugin>(this);
    return this.#config;
  }

  get database(): FullDatabasePlugin<Plugin> {
    return this.application.database.getPlugin<Plugin>(this.metadata.id);
  }

  abstract registerExtensions(): Promise<void>;

  cleanup(): void {
    this.stopEvents();
  }

  private createDiscordManagerWithPlugin(plugin: Plugin): WithPlugin<DiscordManagerWithClient, Plugin> {
    return new Proxy(this.application.discord, {
      get: (target, property, receiver) => {
        if (property === 'plugin') return plugin;
        return Reflect.get(target, property, receiver);
      },
      set: (target, property, value, receiver) => {
        if (property === 'plugin') return true;
        return Reflect.set(target, property, value, receiver);
      }
    }) as WithPlugin<DiscordManagerWithClient, Plugin>;
  }

  private createScriptManagerWithPlugin(plugin: Plugin): WithPlugin<ScriptManager, Plugin> {
    return new Proxy(this.application.scripts, {
      get: (target, property, receiver) => {
        if (property === 'plugin') return plugin;
        return Reflect.get(target, property, receiver);
      },
      set: (target, property, value, receiver) => {
        if (property === 'plugin') return true;
        return Reflect.set(target, property, value, receiver);
      }
    }) as WithPlugin<ScriptManager, Plugin>;
  }

  protected registerDiscordCommand(
    factory: (
      discord: WithPlugin<DiscordManagerWithClient, Plugin>
    ) => DiscordCommand<WithPlugin<DiscordManagerWithClient, Plugin>>
  ): void {
    this.application.discord.commandHandler.loadElement(
      factory(this.createDiscordManagerWithPlugin(this as unknown as Plugin)),
      this.metadata.id
    );
  }

  protected registerDiscordContextMenu(
    factory: (
      discord: WithPlugin<DiscordManagerWithClient, Plugin>
    ) => DiscordContextMenu<ContextMenuCommandInteraction, WithPlugin<DiscordManagerWithClient, Plugin>>
  ): void {
    this.application.discord.contextMenuHandler.loadElement(
      factory(this.createDiscordManagerWithPlugin(this as unknown as Plugin)),
      this.metadata.id
    );
  }

  protected registerDiscordButton(
    factory: (
      discord: WithPlugin<DiscordManagerWithClient, Plugin>
    ) => DiscordButton<WithPlugin<DiscordManagerWithClient, Plugin>>
  ): void {
    this.application.discord.buttonHandler.loadElement(
      factory(this.createDiscordManagerWithPlugin(this as unknown as Plugin)),
      this.metadata.id
    );
  }

  protected registerDiscordModal(
    factory: (
      discord: WithPlugin<DiscordManagerWithClient, Plugin>
    ) => DiscordModal<WithPlugin<DiscordManagerWithClient, Plugin>>
  ): void {
    this.application.discord.modalHandler.loadElement(
      factory(this.createDiscordManagerWithPlugin(this as unknown as Plugin)),
      this.metadata.id
    );
  }

  protected registerDiscordStringSelectMenu(
    factory: (
      discord: WithPlugin<DiscordManagerWithClient, Plugin>
    ) => DiscordStringSelectMenu<WithPlugin<DiscordManagerWithClient, Plugin>>
  ): void {
    this.application.discord.stringSelectMenuHandler.loadElement(
      factory(this.createDiscordManagerWithPlugin(this as unknown as Plugin)),
      this.metadata.id
    );
  }

  protected registerDiscordUserSelectMenu(
    factory: (
      discord: WithPlugin<DiscordManagerWithClient, Plugin>
    ) => DiscordUserSelectMenu<WithPlugin<DiscordManagerWithClient, Plugin>>
  ): void {
    this.application.discord.userSelectMenuHandler.loadElement(
      factory(this.createDiscordManagerWithPlugin(this as unknown as Plugin)),
      this.metadata.id
    );
  }

  protected registerScript(
    factory: (scriptManager: WithPlugin<ScriptManager, Plugin>) => BaseScript<WithPlugin<ScriptManager, Plugin>>
  ): void {
    this.application.scripts.registerScript(
      factory(this.createScriptManagerWithPlugin(this as unknown as Plugin)),
      this.metadata.id
    );
  }
}

export default BasePlugin;
