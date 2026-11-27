import type { ScriptScheduleType } from '../../../../types/scripts.ts';

abstract class BaseScriptMetadataSchedule<T> {
  abstract readonly type: ScriptScheduleType;
  readonly #value: T;
  constructor(input: T) {
    this.#value = input;
  }

  get value(): T {
    return this.#value;
  }
}

export default BaseScriptMetadataSchedule;
