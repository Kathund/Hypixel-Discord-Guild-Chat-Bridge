import BaseScriptMetadataSchedule from './BaseScriptMetadataSchedule.ts';
import { ScriptScheduleType } from 'Hypixel-Discord-Guild-Chat-Bridge/Types';

class EmptyScriptMetadataSchedule extends BaseScriptMetadataSchedule<null> {
  override readonly type: ScriptScheduleType = ScriptScheduleType.Empty;
  constructor() {
    super(null);
  }
}

export default EmptyScriptMetadataSchedule;
