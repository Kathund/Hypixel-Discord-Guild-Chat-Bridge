import type CronScriptMetadataSchedule from '../scripts/private/metadata/schedule/CronScriptMetadataSchedule.ts';
import type EmptyScriptMetadataSchedule from '../scripts/private/metadata/schedule/EmptyScriptMetadataSchedule.ts';
import type IntervalScriptMetadataSchedule from '../scripts/private/metadata/schedule/IntervalScriptMetadataSchedule.ts';

export enum ScriptScheduleType {
  Interval,
  Cron,
  Empty
}

export type ScriptSchedule = CronScriptMetadataSchedule | EmptyScriptMetadataSchedule | IntervalScriptMetadataSchedule;

export function isCronScriptMetadataSchedule(schedule: ScriptSchedule): schedule is CronScriptMetadataSchedule {
  return schedule.type === ScriptScheduleType.Cron;
}

export function isIntervalScriptMetadataSchedule(schedule: ScriptSchedule): schedule is IntervalScriptMetadataSchedule {
  return schedule.type === ScriptScheduleType.Interval;
}

export function isEmptyScriptMetadataSchedule(schedule: ScriptSchedule): schedule is EmptyScriptMetadataSchedule {
  return schedule.type === ScriptScheduleType.Empty;
}
