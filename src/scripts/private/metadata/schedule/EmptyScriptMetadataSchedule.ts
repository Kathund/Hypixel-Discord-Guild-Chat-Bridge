import BaseScriptMetadataSchedule from './BaseScriptMetadataSchedule.ts';
import { ScriptScheduleType } from '../../../../types/scripts.ts';

class EmptyScriptMetadataSchedule extends BaseScriptMetadataSchedule<null> {
  override readonly type: ScriptScheduleType = ScriptScheduleType.Empty;
  constructor() {
    super(null);
  }
}

export default EmptyScriptMetadataSchedule;
