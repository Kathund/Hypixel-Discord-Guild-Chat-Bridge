import { BaseManager } from 'Hypixel-Discord-Guild-Chat-Bridge/Core';
import { ExtensionRegistry } from 'Hypixel-Discord-Guild-Chat-Bridge/Extensions';
import { loadExtensionModules } from 'Hypixel-Discord-Guild-Chat-Bridge/Utils';
import type Application from '../Application.ts';
import type BaseScript from './private/BaseScript.ts';

class ScriptManager extends BaseManager {
  readonly #scripts = new ExtensionRegistry<BaseScript>();
  private loaded: boolean = false;
  constructor(readonly application: Application) {
    super();
  }

  async loadElements(): Promise<void> {
    if (!this.loaded) {
      const modules = await loadExtensionModules<BaseScript, ScriptManager>(
        new URL('./scripts/', import.meta.url),
        this
      );
      for (const { extension, source } of modules) this.registerScript(extension, source);
      this.loaded = true;
    }
    console.scripts(`Successfully loaded ${this.#scripts.size} script(s).`);
  }

  override async start(): Promise<void> {
    for (const script of this.#scripts.values()) await script.start();
    console.scripts(`Successfully started ${this.#scripts.size} script(s).`);
  }

  override async stop(): Promise<void> {
    this.stopEvents();
    await Promise.allSettled(this.#scripts.values().map((script) => script.stop()));
  }

  get scripts(): readonly BaseScript[] {
    return this.#scripts.values();
  }

  getScript<Script = BaseScript>(id: string): Script | undefined {
    return this.#scripts.get(id) as Script | undefined;
  }

  registerScript(script: BaseScript, source: string = 'programmatic'): void {
    this.#scripts.register(script.metadata.id, script, [], source);
  }

  async startScriptsFromSource(source: string): Promise<void> {
    const scripts = this.#scripts
      .entries()
      .filter(([id]) => this.#scripts.sourceOf(id) === source)
      .map(([, script]) => script);
    for (const script of scripts) await script.start();
  }

  async unregisterScriptsFromSource(source: string): Promise<void> {
    const scripts = this.#scripts
      .entries()
      .filter(([id]) => this.#scripts.sourceOf(id) === source)
      .map(([, script]) => script);
    await Promise.allSettled(scripts.map((script) => script.stop()));
    this.#scripts.unregisterSource(source);
  }
}

export default ScriptManager;
