import ConfigManager from '../../src/ConfigManager.ts';
import '../../src/core/logger.ts';

await new ConfigManager().validateExampleConfig();
process.exit(0);
