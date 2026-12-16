import BaseManager from '../../private/BaseManager.ts';
import ms from 'ms';
import prettyMilliseconds from 'pretty-ms';
import { type ScheduledTask, schedule } from 'node-cron';
import {
  isCronScriptMetadataSchedule,
  isEmptyScriptMetadataSchedule,
  isIntervalScriptMetadataSchedule
} from '../../types/scripts.ts';
import { runDetached } from '../../utils/runtimeUtils.ts';
import { toError } from '../../utils/errorUtils.ts';
import type ScriptManager from '../ScriptManager.ts';
import type ScriptMetadata from './metadata/ScriptMetadata.ts';
import type { StringValue } from 'ms';

abstract class BaseScript<Manager extends ScriptManager = ScriptManager> extends BaseManager {
  abstract readonly metadata: ScriptMetadata;
  private interval?: NodeJS.Timeout;
  private cronTask?: ScheduledTask;
  private running: boolean = false;
  private abortController?: AbortController;
  constructor(protected readonly scripts: Manager) {
    super();
  }

  abstract execute(signal: AbortSignal): Promise<void>;

  async runNow(): Promise<number> {
    return await this.runSafely();
  }

  override start(): Promise<void> {
    if (!this.metadata.enabled) {
      console.scripts(`Script \`${this.metadata.id}\` is disabled.`);
      return Promise.resolve();
    }
    if (this.interval || this.cronTask) return Promise.resolve();

    const scriptSchedule = this.metadata.schedule;
    if (isCronScriptMetadataSchedule(scriptSchedule)) {
      const { value } = scriptSchedule;
      console.scripts(`Loaded script \`${this.metadata.id}\` - executing with cron: ${value}.`);
      this.cronTask = schedule(value, () => runDetached(this.runSafely()));
    } else if (isIntervalScriptMetadataSchedule(scriptSchedule)) {
      const { value } = scriptSchedule;
      const intervalMs = ms(value as StringValue);
      console.scripts(
        `Loaded script \`${this.metadata.id}\` - executing every ${intervalMs}ms (${prettyMilliseconds(intervalMs)})`
      );
      this.interval = setInterval(() => runDetached(this.runSafely()), intervalMs);
    } else if (isEmptyScriptMetadataSchedule(scriptSchedule)) {
      console.scripts(`Loaded script \`${this.metadata.id}\` - No execute set`);
    }
    return Promise.resolve();
  }

  override stop(): Promise<void> {
    this.stopEvents();
    if (this.interval) clearInterval(this.interval);
    this.interval = undefined;
    this.cronTask?.stop();
    this.cronTask = undefined;
    this.abortController?.abort(new Error(`Script \`${this.metadata.id}\` stopped.`));
    this.abortController = undefined;
    return Promise.resolve();
  }

  private async runSafely(): Promise<number> {
    if (this.running && !this.metadata.allowOverlap) {
      console.scripts(`Skipped script \`${this.metadata.id}\` because its previous execution is still running.`);
      return -1;
    }

    this.running = true;
    this.abortController = new AbortController();
    const start = performance.now();
    try {
      await this.execute(this.abortController.signal);
    } catch (error: unknown) {
      this.scripts.application.logError(toError(error));
    } finally {
      const durationMs = performance.now() - start;
      this.running = false;
      this.abortController = undefined;
      return durationMs;
    }
  }
}

export default BaseScript;
