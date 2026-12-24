import ConfigPath from './configPath.ts';
import { BaseConfigManager } from 'Hypixel-Discord-Guild-Chat-Bridge/Core';
import { Config, ConfigChangeType, type JsonObject, type MigrationMap } from 'Hypixel-Discord-Guild-Chat-Bridge/Types';
import { readFile, writeFile } from 'node:fs/promises';

class ConfigManager extends BaseConfigManager<Config> {
  protected readonly schema = Config;
  protected readonly versions: Record<number, MigrationMap> = { 2: { bridge: { change: ConfigChangeType.Delete } } };

  private readonly defaultConfigPath = 'config.example.json';

  override async getExampleConfigFile(): Promise<JsonObject> {
    const file = await readFile(this.defaultConfigPath, 'utf-8');
    return this.parseJsonObject(file, this.defaultConfigPath);
  }

  override async getConfigFile(): Promise<JsonObject> {
    const file = await readFile(ConfigPath, 'utf-8');
    return this.parseJsonObject(file, ConfigPath);
  }

  protected override async saveConfigFile(config: JsonObject): Promise<void> {
    await writeFile(ConfigPath, JSON.stringify(config, null, 2), 'utf-8');
  }
}

export default ConfigManager;
