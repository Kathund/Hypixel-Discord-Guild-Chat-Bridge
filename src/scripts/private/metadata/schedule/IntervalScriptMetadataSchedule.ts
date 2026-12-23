import BaseScriptMetadataSchedule from './BaseScriptMetadataSchedule.ts';
import { ScriptScheduleType } from 'Hypixel-Discord-Guild-Chat-Bridge/Types';
import type { StringValue } from 'ms';

class IntervalScriptMetadataSchedule extends BaseScriptMetadataSchedule<StringValue> {
  override readonly type: ScriptScheduleType = ScriptScheduleType.Interval;
}

export default IntervalScriptMetadataSchedule;
