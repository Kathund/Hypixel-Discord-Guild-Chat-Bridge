import EmptyScriptMetadataSchedule from './schedule/EmptyScriptMetadataSchedule.ts';
import type { ScriptSchedule } from 'Hypixel-Discord-Guild-Chat-Bridge/Types';

class ScriptMetadata {
  readonly #id: string;
  #enabled: boolean = true;
  #allowOverlap: boolean = false;
  #schedule: ScriptSchedule = new EmptyScriptMetadataSchedule();
  constructor(idInput: string) {
    this.#id = idInput;
  }

  get id(): string {
    return this.#id;
  }

  setEnabled(enabled: boolean): this {
    this.#enabled = enabled;
    return this;
  }

  get enabled(): boolean {
    return this.#enabled;
  }

  setAllowOverlap(allowOverlap: boolean): this {
    this.#allowOverlap = allowOverlap;
    return this;
  }

  get allowOverlap(): boolean {
    return this.#allowOverlap;
  }

  setSchedule(schedule: ScriptSchedule): this {
    this.#schedule = schedule;
    return this;
  }

  get schedule(): ScriptSchedule {
    return this.#schedule;
  }
}

export default ScriptMetadata;
