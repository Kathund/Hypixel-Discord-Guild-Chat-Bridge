import BaseScriptMetadataSchedule from './BaseScriptMetadataSchedule.ts';
import { ScriptScheduleType } from 'Hypixel-Discord-Guild-Chat-Bridge/Types';

class CronScriptMetadataSchedule extends BaseScriptMetadataSchedule<string> {
  override readonly type: ScriptScheduleType = ScriptScheduleType.Cron;
}

export default CronScriptMetadataSchedule;
