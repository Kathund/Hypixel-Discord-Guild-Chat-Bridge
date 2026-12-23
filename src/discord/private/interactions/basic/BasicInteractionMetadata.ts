import { InteractionFlag, InteractionPermission, InteractionResponse } from 'Hypixel-Discord-Guild-Chat-Bridge/Types';

class BasicInteractionMetadata {
  readonly #ids: string[] = [];
  readonly #flags: InteractionFlag[] = [];
  #permission: InteractionPermission = InteractionPermission.Anyone;
  #response: InteractionResponse = InteractionResponse.Public;
  #fetchGuildMember: boolean = true;
  #cleanErrorTitle: string | null = null;

  static is(value: unknown): value is BasicInteractionMetadata {
    if (typeof value !== 'object' || value === null) return false;

    const ids: unknown = Reflect.get(value, 'ids');
    const flags: unknown = Reflect.get(value, 'flags');
    const permission: unknown = Reflect.get(value, 'permission');
    const response: unknown = Reflect.get(value, 'response');
    const fetchGuildMember: unknown = Reflect.get(value, 'fetchGuildMember');
    const cleanErrorTitle: unknown = Reflect.get(value, 'cleanErrorTitle');

    return (
      Array.isArray(ids) &&
      ids.every((id: unknown) => typeof id === 'string') &&
      Array.isArray(flags) &&
      flags.every((flag: unknown) => Object.values(InteractionFlag).some((enumValue) => enumValue === flag)) &&
      Object.values(InteractionPermission).some((enumValue) => enumValue === permission) &&
      Object.values(InteractionResponse).some((enumValue) => enumValue === response) &&
      typeof fetchGuildMember === 'boolean' &&
      (typeof cleanErrorTitle === 'string' || cleanErrorTitle === null)
    );
  }

  constructor(id: string | string[] = []) {
    if (Array.isArray(id)) this.#ids.push(...id);
    else this.#ids.push(id);
  }

  get ids(): string[] {
    return [...this.#ids];
  }

  setFlags(...flags: InteractionFlag[]): this {
    this.#flags.push(...flags);
    return this;
  }

  get flags(): InteractionFlag[] {
    return [...this.#flags];
  }

  setPermission(permission: InteractionPermission): this {
    this.#permission = permission;
    return this;
  }

  get permission(): InteractionPermission {
    return this.#permission;
  }

  setResponse(response: InteractionResponse): this {
    this.#response = response;
    return this;
  }

  get response(): InteractionResponse {
    return this.#response;
  }

  setFetchGuildMember(fetchGuildMember: boolean): this {
    this.#fetchGuildMember = fetchGuildMember;
    return this;
  }

  get fetchGuildMember(): boolean {
    return this.#fetchGuildMember;
  }

  setCleanErrorTitle(title: string | null): this {
    this.#cleanErrorTitle = title;
    return this;
  }

  get cleanErrorTitle(): string | null {
    return this.#cleanErrorTitle;
  }
}

export default BasicInteractionMetadata;
