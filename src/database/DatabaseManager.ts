import BaseDatabaseManager from './BaseDatabaseManager.ts';
import FullDatabasePlugin from './private/FullDatabasePlugin.ts';
import { PluginConfigValueType } from 'Hypixel-Discord-Guild-Chat-Bridge/Types';
import type Application from '../Application.ts';
import type {
  BaseDatabaseItem,
  DatabasePlugin,
  DatabasePluginConfigValue,
  PluginConfigOptionJSON
} from 'Hypixel-Discord-Guild-Chat-Bridge/Types';
import type { BasePlugin } from 'Hypixel-Discord-Guild-Chat-Bridge/Plugins';

class DatabaseManager extends BaseDatabaseManager {
  protected override databaseMigrationsPath: string = 'src/database/migrations';
  constructor(readonly application: Application) {
    super(application.config.other.sqlitedb);
  }

  getPlugin<PluginType extends BasePlugin<PluginType>>(
    id: BaseDatabaseItem['id'],
    enabledByDefault: boolean = false
  ): FullDatabasePlugin<PluginType> {
    const data = this.db
      .prepare<[BaseDatabaseItem['id']], DatabasePlugin>('SELECT * FROM plugins WHERE id = ?')
      .get(id);
    if (!data) return this.updatePlugin<PluginType>({ id, enabled: enabledByDefault ? 1 : 0 });
    return new FullDatabasePlugin(data, this);
  }

  updatePlugin<PluginType extends BasePlugin<PluginType>>(
    plugin: Omit<DatabasePlugin, 'lastUpdated'>
  ): FullDatabasePlugin<PluginType> {
    this.db
      .prepare<DatabasePlugin>(
        'INSERT INTO plugins (id, lastUpdated, enabled) VALUES (@id, @lastUpdated, @enabled) ON CONFLICT(id) DO UPDATE SET lastUpdated = excluded.lastUpdated, enabled = excluded.enabled'
      )
      .run({ ...plugin, lastUpdated: Date.now() });
    return this.getPlugin<PluginType>(plugin.id);
  }

  getPluginConfigValue(id: string, option: PluginConfigOptionJSON): string | boolean | undefined {
    const storedValue = this.db
      .prepare<[string, string], DatabasePluginConfigValue>(
        'SELECT * FROM plugin_config WHERE id = ? AND configKey = ?'
      )
      .get(id, option.name);
    if (!storedValue || storedValue.type !== option.type) return option.defaultValue ?? undefined;

    const value: unknown = JSON.parse(storedValue.value);
    if (value === null) return option.defaultValue ?? undefined;

    switch (option.type) {
      case PluginConfigValueType.Boolean:
        if (typeof value === 'boolean') return value;
        break;
      case PluginConfigValueType.String:
      case PluginConfigValueType.DiscordChannel:
      case PluginConfigValueType.DiscordUser:
        if (typeof value === 'string') return value;
        break;
      default:
        break;
    }

    throw new Error(`Invalid stored value for plugin "${id}" config option "${option.name}"`);
  }

  updatePluginConfigValue(
    data: Omit<DatabasePluginConfigValue, 'lastUpdated' | 'value'> & { value: string | boolean | undefined }
  ): void {
    this.db
      .prepare<DatabasePluginConfigValue>(
        'INSERT INTO plugin_config (id, lastUpdated, configKey, type, value) VALUES (@id, @lastUpdated, @configKey, @type, @value) ON CONFLICT(id, configKey) DO UPDATE SET type = excluded.type, value = excluded.value'
      )
      .run({ ...data, lastUpdated: Date.now(), value: JSON.stringify(data.value ?? null) });
  }
}

export default DatabaseManager;
