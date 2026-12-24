import BasePluginConfigOption from './BasePluginConfigOption.ts';
import { type BooleanPluginConfigOptionJSON, PluginConfigValueType } from 'Hypixel-Discord-Guild-Chat-Bridge/Types';

class BooleanPluginConfigOption extends BasePluginConfigOption<BooleanPluginConfigOptionJSON, boolean> {
  override toHuman(value: boolean | undefined): string {
    if (value === undefined) return 'Not set';
    return String(value);
  }

  override toJSON(): BooleanPluginConfigOptionJSON {
    return {
      name: this.name,
      description: this.description,
      required: this.required,
      type: PluginConfigValueType.Boolean,
      defaultValue: this.defaultValue
    };
  }
}

export default BooleanPluginConfigOption;
