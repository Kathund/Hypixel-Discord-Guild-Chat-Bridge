import ConfigManager from '../../src/ConfigManager.ts';
import '../../src/core/logger.ts';

await new ConfigManager().validate();
process.exit(0);
