import BaseDatabaseManager from './BaseDatabaseManager.ts';
import type Application from '../Application.ts';

class DatabaseManager extends BaseDatabaseManager {
  protected override databaseMigrationsPath: string = 'src/database/migrations';
  constructor(readonly application: Application) {
    super(application.config.other.sqlitedb);
  }
}

export default DatabaseManager;
