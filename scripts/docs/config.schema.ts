import zod from 'zod';
import { Config } from 'Hypixel-Discord-Guild-Chat-Bridge/Types';
import { saveFile } from '../utils.ts';

await saveFile('docs/config.schema.json', JSON.stringify(zod.toJSONSchema(Config)));
