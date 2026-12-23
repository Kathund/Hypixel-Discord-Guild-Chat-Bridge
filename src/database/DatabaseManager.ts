import BaseDatabaseManager from './BaseDatabaseManager.ts';
import FullDatabasePlugin from './private/FullDatabasePlugin.ts';
import type Application from '../Application.ts';
import type { BaseDatabaseItem, DatabasePlugin } from 'Hypixel-Discord-Guild-Chat-Bridge/Types';
import type { BasePlugin } from 'Hypixel-Discord-Guild-Chat-Bridge/Plugins';

class DatabaseManager extends BaseDatabaseManager {
  protected override databaseMigrationsPath: string = 'src/database/migrations';
  constructor(readonly application: Application) {
    super(application.config.other.sqlitedb);
  }

  getPlugin<PluginType extends BasePlugin<PluginType>>(id: BaseDatabaseItem['id']): FullDatabasePlugin<PluginType> {
    const data = this.db
      .prepare<[BaseDatabaseItem['id']], DatabasePlugin>('SELECT * FROM plugins WHERE id = ?')
      .get(id);
    if (!data) return this.updatePlugin<PluginType>({ id, enabled: 0 });
    return new FullDatabasePlugin(data, this);
  }

  updatePlugin<PluginType extends BasePlugin<PluginType>>(
    plugin: Omit<DatabasePlugin, 'lastUpdated'>
  ): FullDatabasePlugin<PluginType> {
    this.db
      .prepare(
        'INSERT INTO plugins (id, lastUpdated, enabled) VALUES (@id, @lastUpdated, @enabled) ON CONFLICT(id) DO UPDATE SET lastUpdated = excluded.lastUpdated, enabled = excluded.enabled'
      )
      .run({ ...plugin, lastUpdated: Date.now() });
    return this.getPlugin<PluginType>(plugin.id);
  }
}

export default DatabaseManager;
