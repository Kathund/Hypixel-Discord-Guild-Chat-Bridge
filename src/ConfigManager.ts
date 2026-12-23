import { BaseConfigManager } from 'Hypixel-Discord-Guild-Chat-Bridge/Core';
import { Config, type JsonObject, type MigrationMap } from 'Hypixel-Discord-Guild-Chat-Bridge/Types';
import { readFile, writeFile } from 'node:fs/promises';

class ConfigManager extends BaseConfigManager<Config> {
  protected readonly schema = Config;
  protected readonly versions: Record<number, MigrationMap> = {};

  private readonly configPath = process.env.CONFIG_PATH ?? 'config.json';
  private readonly defaultConfigPath = 'config.example.json';

  override async getExampleConfigFile(): Promise<JsonObject> {
    const file = await readFile(this.defaultConfigPath, 'utf-8');
    return this.parseJsonObject(file, this.defaultConfigPath);
  }

  override async getConfigFile(): Promise<JsonObject> {
    const file = await readFile(this.configPath, 'utf-8');
    return this.parseJsonObject(file, this.configPath);
  }

  protected override async saveConfigFile(config: JsonObject): Promise<void> {
    await writeFile(this.configPath, JSON.stringify(config, null, 2), 'utf-8');
  }
}

export default ConfigManager;
