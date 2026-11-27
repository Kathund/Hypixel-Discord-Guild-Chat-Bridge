import BaseConfigManager from './private/BaseConfigManager.ts';
import { Config, type MigrationMap } from './types/config.ts';

class ConfigManager extends BaseConfigManager<Config> {
  protected readonly configPath = process.env.CONFIG_PATH ?? 'config.json';
  protected readonly defaultConfigPath = 'config.example.json';
  protected readonly schema = Config;
  protected readonly versions: Record<number, MigrationMap> = {};
}

export default ConfigManager;
