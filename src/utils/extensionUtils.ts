import ExtensionRegistrationError from '../private/extensions/ExtensionRegistrationError.ts';
import HypixelDiscordGuildChatBridgeError from '../private/error.ts';
import { readdir } from 'node:fs/promises';
import type BasePlugin from '../plugins/private/BasePlugin.ts';
import type { ObjectEncodingOptions, PathLike } from 'node:fs';

export async function readdirSafe(
  path: PathLike,
  options?:
    | (ObjectEncodingOptions & { withFileTypes?: false | undefined; recursive?: boolean | undefined })
    | BufferEncoding
    | null
): Promise<string[]> {
  try {
    return await readdir(path, options);
  } catch (error: any) {
    if (error.code === 'ENOENT') return [];
    throw error;
  }
}

export type ExtensionConstructor<Extension, Context> = new (context: Context) => Extension;
export type ExtensionModuleFilter = (relativePath: string) => boolean;

export interface ExtensionModule<Extension, Context> {
  default: ExtensionConstructor<Extension, Context>;
}

export function isExtensionModule<Extension, Context>(value: unknown): value is ExtensionModule<Extension, Context> {
  return typeof value === 'object' && value !== null && typeof Reflect.get(value, 'default') === 'function';
}

export async function loadExtensionModules<Extension, Context>(
  directory: URL,
  context: Context,
  include: ExtensionModuleFilter = () => true
): Promise<readonly { extension: Extension; source: string }[]> {
  const files = await readdirSafe(directory, { recursive: true, encoding: 'utf-8' });
  const extension = import.meta.filename.endsWith('.ts') ? '.ts' : '.js';
  const modules: { extension: Extension; source: string }[] = [];

  for (const file of files.filter((name) => name.endsWith(extension) && include(name))) {
    const source = new URL(file, directory).href;
    try {
      const imported: unknown = await import(source);
      if (!isExtensionModule<Extension, Context>(imported)) {
        throw new HypixelDiscordGuildChatBridgeError(
          `Invalid extension module: ${source}. A default class export is required.`
        );
      }
      modules.push({ extension: new imported.default(context), source });
    } catch (error: unknown) {
      if (error instanceof HypixelDiscordGuildChatBridgeError) throw error;
      const message = error instanceof Error ? error.message : String(error);
      throw new HypixelDiscordGuildChatBridgeError(`Failed to load extension module ${source}: ${message}`);
    }
  }

  return modules;
}

export function validateExtensionIsPlugin(extension: unknown, source: string): asserts extension is BasePlugin<any> {
  try {
    if (typeof extension !== 'object' || extension === null) throw new Error();
    const metadata: unknown = Reflect.get(extension, 'metadata');
    if (typeof metadata !== 'object' || metadata === null) throw new Error();
    const name: unknown = Reflect.get(metadata, 'name');
    const id: unknown = Reflect.get(metadata, 'id');
    const toJSON: unknown = Reflect.get(metadata, 'toJSON');
    if (
      typeof name !== 'string' ||
      name.trim().length === 0 ||
      typeof id !== 'string' ||
      id.trim().length === 0 ||
      typeof toJSON !== 'function' ||
      typeof Reflect.get(extension, 'registerExtensions') !== 'function' ||
      typeof Reflect.get(extension, 'start') !== 'function' ||
      typeof Reflect.get(extension, 'stop') !== 'function'
    ) {
      throw new Error();
    }
    Reflect.apply(toJSON, metadata, []);
  } catch {
    throw new ExtensionRegistrationError(
      source,
      'Default export must construct a valid plugin (metadata, registerExtensions, start, stop).'
    );
  }
}
