import { BaseManager } from 'Hypixel-Discord-Guild-Chat-Bridge/Core';
import { ExtensionRegistry } from 'Hypixel-Discord-Guild-Chat-Bridge/Extensions';
import { loadExtensionModules, readdirSafe, validateExtensionIsPlugin } from 'Hypixel-Discord-Guild-Chat-Bridge/Utils';
import type Application from '../Application.ts';
import type BasePlugin from './private/BasePlugin.ts';

class PluginManager extends BaseManager {
  readonly #plugins = new ExtensionRegistry<BasePlugin<any>>();
  readonly #pluginDirectories = new Map<string, { id: string; directory: URL; entryFile: string; builtIn: boolean }>();
  readonly #registeredPlugins = new Set<string>();
  readonly #startedPlugins = new Set<string>();
  private discovered: boolean = false;
  constructor(readonly application: Application) {
    super();
  }

  async loadElements(): Promise<void> {
    await this.discoverPlugins();
    for (const [lookupId, descriptor] of this.#pluginDirectories) {
      try {
        const plugin = await this.loadPlugin(lookupId);
        const enabledByDefault = plugin.metadata.toJSON(descriptor.builtIn).enabledByDefault;
        if (this.application.database.getPlugin(descriptor.id, enabledByDefault).enabled) {
          await this.registerPluginExtensions(plugin);
        }
      } catch (error: unknown) {
        await this.skipPlugin(lookupId, 'load', error);
      }
    }
  }

  override async start(): Promise<void> {
    for (const plugin of this.#plugins.values()) {
      if (!this.application.database.getPlugin(plugin.metadata.id).enabled) continue;
      try {
        await this.startPlugin(plugin);
      } catch (error: unknown) {
        await this.skipPlugin(plugin.metadata.id, 'start', error);
      }
    }
    this.state = 'running';
    console.plugins(`Successfully loaded ${this.#plugins.size} plugin(s).`);
  }

  override async stop(): Promise<void> {
    this.stopEvents();
    await Promise.allSettled(
      this.#plugins.values().map(async (plugin) => {
        if (this.#startedPlugins.has(plugin.metadata.id)) await plugin.stop();
        console.plugins(`${plugin.metadata.name} Plugin Stopped.`);
        plugin.cleanup();
      })
    );
    this.#startedPlugins.clear();
    this.state = 'idle';
  }

  async enablePlugin(id: string): Promise<BasePlugin<any>> {
    await this.discoverPlugins();
    const plugin = await this.loadPlugin(id);
    await this.registerPluginExtensions(plugin);
    this.application.database.updatePlugin({ id: plugin.metadata.id, enabled: 1 });
    if (this.state === 'running') {
      await this.startPlugin(plugin);
      await this.application.scripts.startScriptsFromSource(plugin.metadata.id);
      await this.application.discord.commandHandler.deployRegisteredCommands();
    }
    return plugin;
  }

  async disablePlugin(id: string): Promise<boolean> {
    await this.discoverPlugins();
    const descriptor = this.#pluginDirectories.get(id);
    if (!descriptor) return false;

    const plugin = this.#plugins.get(id) ?? (await this.loadPlugin(id));
    if (!plugin.metadata.toJSON(descriptor.builtIn).canBeDisabled) return false;

    if (this.#startedPlugins.delete(plugin.metadata.id)) await plugin.stop();
    plugin.cleanup();
    await this.unregisterPluginExtensions(plugin);
    await this.application.discord.commandHandler.deployRegisteredCommands();

    this.application.database.updatePlugin({ id: descriptor.id, enabled: 0 });
    return true;
  }

  get plugins(): readonly BasePlugin<any>[] {
    return this.#plugins.values();
  }

  getPlugin<Plugin = BasePlugin<any>>(id: string): Plugin | undefined {
    return this.#plugins.get(id) as Plugin | undefined;
  }

  private async discoverPlugins(): Promise<void> {
    if (this.discovered) return;
    const roots = [
      { directory: new URL('./inBuilt/', import.meta.url), builtIn: true },
      { directory: new URL('../../plugins/', import.meta.url), builtIn: false }
    ];
    const entryFile = import.meta.filename.endsWith('.ts') ? 'index.ts' : 'index.js';
    for (const root of roots) {
      const files = await readdirSafe(root.directory, { recursive: true, encoding: 'utf-8' });
      for (const file of files.filter((name) => name.endsWith(`/${entryFile}`))) {
        const directoryPath = file.slice(0, -entryFile.length);
        const folder = directoryPath.split('/').filter(Boolean).at(-1);
        if (!folder) continue;
        if (this.#pluginDirectories.has(folder)) throw new Error(`Duplicate plugin directory identifier: ${folder}`);
        this.#pluginDirectories.set(folder, {
          id: folder,
          directory: new URL(directoryPath, root.directory),
          entryFile,
          builtIn: root.builtIn
        });
      }
    }
    this.discovered = true;
  }

  private async loadPlugin(id: string): Promise<BasePlugin<any>> {
    const existing = this.#plugins.get(id);
    if (existing) return existing;
    const descriptor = this.#pluginDirectories.get(id);
    if (!descriptor) throw new Error(`Unknown plugin: ${id}`);
    const modules = await loadExtensionModules<BasePlugin<any>, Application>(
      descriptor.directory,
      this.application,
      (relativePath) => relativePath === descriptor.entryFile
    );
    const module = modules[0];
    if (!module) throw new Error(`Plugin entry point not found: ${id}`);
    const { extension, source } = module;
    validateExtensionIsPlugin(extension, source);
    if (extension.metadata.id !== id) {
      throw new Error(`Plugin directory identifier "${id}" does not match metadata id "${extension.metadata.id}".`);
    }
    this.#plugins.register(extension.metadata.id, extension, [], source);
    return extension;
  }

  private async registerPluginExtensions(plugin: BasePlugin<any>): Promise<void> {
    if (this.#registeredPlugins.has(plugin.metadata.id)) return;
    try {
      await plugin.registerExtensions();
      this.#registeredPlugins.add(plugin.metadata.id);
    } catch (error: unknown) {
      plugin.cleanup();
      await this.unregisterPluginExtensions(plugin);
      throw error;
    }
  }

  private async unregisterPluginExtensions(plugin: BasePlugin<any>): Promise<void> {
    this.#registeredPlugins.delete(plugin.metadata.id);
    await this.application.scripts.unregisterScriptsFromSource(plugin.metadata.id);
    for (const handler of [
      this.application.discord.buttonHandler,
      this.application.discord.commandHandler,
      this.application.discord.contextMenuHandler,
      this.application.discord.modalHandler,
      this.application.discord.stringSelectMenuHandler,
      this.application.discord.userSelectMenuHandler
    ]) {
      handler.unregisterSource(plugin.metadata.id);
    }
  }

  private async startPlugin(plugin: BasePlugin<any>): Promise<void> {
    if (this.#startedPlugins.has(plugin.metadata.id)) return;
    await plugin.start();
    console.plugins(`${plugin.metadata.name} Plugin Started.`);
    this.#startedPlugins.add(plugin.metadata.id);
  }

  private async skipPlugin(id: string, stage: 'load' | 'start', error: unknown): Promise<void> {
    const plugin = this.#plugins.get(id);
    if (plugin) {
      plugin.cleanup();
      await this.unregisterPluginExtensions(plugin);
      this.#plugins.unregister(plugin.metadata.id);
      this.#startedPlugins.delete(plugin.metadata.id);
    }

    console.error(new Error(`Failed to ${stage} plugin "${id}". Skipping it.`, { cause: error }));
  }
}

export default PluginManager;
