import BaseScriptMetadataSchedule from './BaseScriptMetadataSchedule.ts';
import { ScriptScheduleType } from '../../../../types/scripts.ts';

class CronScriptMetadataSchedule extends BaseScriptMetadataSchedule<string> {
  override readonly type: ScriptScheduleType = ScriptScheduleType.Cron;
}

export default CronScriptMetadataSchedule;
