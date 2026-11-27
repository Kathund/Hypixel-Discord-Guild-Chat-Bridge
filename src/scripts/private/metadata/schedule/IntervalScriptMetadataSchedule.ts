import BaseScriptMetadataSchedule from './BaseScriptMetadataSchedule.ts';
import { ScriptScheduleType } from '../../../../types/scripts.ts';
import type { StringValue } from 'ms';

class IntervalScriptMetadataSchedule extends BaseScriptMetadataSchedule<StringValue> {
  override readonly type: ScriptScheduleType = ScriptScheduleType.Interval;
}

export default IntervalScriptMetadataSchedule;
