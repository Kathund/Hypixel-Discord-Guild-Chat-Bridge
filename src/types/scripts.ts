import type {
  CronScriptMetadataSchedule,
  EmptyScriptMetadataSchedule,
  IntervalScriptMetadataSchedule
} from 'Hypixel-Discord-Guild-Chat-Bridge/Scripts';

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
