import BaseManager from '../../private/BaseManager.ts';
import type Application from '../../Application.ts';
import type BaseScript from '../../scripts/private/BaseScript.ts';
import type DiscordButton from '../../discord/private/interactions/DiscordButton.ts';
import type DiscordCommand from '../../discord/private/interactions/commands/DiscordCommand.ts';
import type DiscordModal from '../../discord/private/interactions/DiscordModal.ts';
import type DiscordStringSelectMenu from '../../discord/private/interactions/DiscordStringSelectMenu.ts';
import type DiscordUserSelectMenu from '../../discord/private/interactions/DiscordUserSelectMenu.ts';
import type PluginMetadata from './PluginMetadata.ts';
import type ScriptManager from '../../scripts/ScriptManager.ts';
import type { DiscordManagerWithClient } from '../../types/discord.ts';
import type { WithPlugin } from '../../types/plugins.ts';

abstract class BasePlugin<Plugin extends BasePlugin<Plugin>> extends BaseManager {
  abstract readonly metadata: PluginMetadata;

  constructor(readonly application: Application) {
    super();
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
    }) as unknown as WithPlugin<DiscordManagerWithClient, Plugin>;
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
    }) as unknown as WithPlugin<ScriptManager, Plugin>;
  }

  protected registerDiscordCommand(
    factory: (
      discord: WithPlugin<DiscordManagerWithClient, Plugin>
    ) => DiscordCommand<WithPlugin<DiscordManagerWithClient, Plugin>>
  ): void {
    this.application.discord.commandHandler.loadElementsGenericRegister(
      'plugin',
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
