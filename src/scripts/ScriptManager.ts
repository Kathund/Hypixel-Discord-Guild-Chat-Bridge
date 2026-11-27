import ExtensionRegistry from '../private/extensions/ExtensionRegistry.ts';
import { loadExtensionModules } from '../private/extensions/moduleLoader.ts';
import type Application from '../Application.ts';
import type BaseScript from './private/BaseScript.ts';
import type { Lifecycle } from '../private/Lifecycle.ts';

class ScriptManager implements Lifecycle {
  readonly #scripts = new ExtensionRegistry<BaseScript>();
  private loaded: boolean = false;
  constructor(readonly application: Application) {}

  async start(): Promise<void> {
    if (!this.loaded) {
      const modules = await loadExtensionModules<BaseScript, ScriptManager>(
        new URL('./scripts/', import.meta.url),
        this
      );
      for (const { extension, source } of modules) this.#scripts.register(extension.metadata.id, extension, [], source);
      this.loaded = true;
    }
    for (const script of this.#scripts.values()) await script.start();
    console.scripts(`Successfully loaded ${this.#scripts.size} script(s).`);
  }

  async stop(): Promise<void> {
    await Promise.allSettled(this.#scripts.values().map((script) => script.stop()));
  }

  get scripts(): readonly BaseScript[] {
    return this.#scripts.values();
  }

  getScript<Script = BaseScript>(id: string): Script | undefined {
    return this.#scripts.get(id) as Script | undefined;
  }
}

export default ScriptManager;
