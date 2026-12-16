import BasicInteractionMetadata from './interactions/basic/BasicInteractionMetadata.ts';
import ExtensionRegistry from '../../private/extensions/ExtensionRegistry.ts';
import HypixelDiscordGuildChatBridgeError from '../../private/error.ts';
import {
  type DiscordManagerWithClient,
  InteractionFlag,
  InteractionPermission,
  type InteractionTypes
} from '../../types/discord.ts';
import {
  convertInteractionTypeToHuman,
  isAdminMember,
  isApplicationOwner,
  isInteractionInsideOfGuild,
  isStaffMember
} from '../../utils/discordUtils.ts';
import { loadExtensionModules } from '../../utils/extensionUtils.ts';
import { toError } from '../../utils/errorUtils.ts';
import type BasicInteractionData from './interactions/basic/BasicInteractionData.ts';
import type DiscordManager from '../DiscordManager.ts';
import type { BaseInteraction } from 'discord.js';

abstract class BaseInteractionHandler<
  Interaction extends InteractionTypes,
  ElementData extends BasicInteractionData<Interaction, DiscordManagerWithClient, any>
> {
  readonly #elements = new ExtensionRegistry<ElementData>();
  constructor(protected readonly discord: DiscordManager) {}

  abstract getRawIdFromInteraction(interaction: Interaction): string;

  getIdFromInteraction(interaction: Interaction): string {
    return this.getRawIdFromInteraction(interaction);
  }

  abstract handleResponse(interaction: Interaction, element: ElementData): Promise<any>;

  // eslint-disable-next-line require-await
  async beforeExectue(_interaction: Interaction, _element: ElementData): Promise<boolean> {
    return false;
  }

  async onInteraction(interaction: Interaction) {
    console.discord(
      `Interaction ${convertInteractionTypeToHuman(interaction.type)} triggered by @${interaction.user.username} (${interaction.user.id}) | ${this.getIdFromInteraction(interaction)} (${this.getRawIdFromInteraction(interaction)})`
    );

    const element = this.getElement(this.getIdFromInteraction(interaction));
    if (!element) return;

    try {
      await this.handleResponse(interaction, element);

      this.checkInteractionFlags(interaction, element.metadata.flags);

      if (!isInteractionInsideOfGuild(interaction)) {
        throw new HypixelDiscordGuildChatBridgeError('Please run this interaction inside of a guild');
      }
      if (element.metadata.fetchGuildMember) {
        interaction.member = await interaction.guild.members.fetch(interaction.user.id);
      }

      await this.checkPermission(interaction, element.metadata.permission);

      const shouldReturn = await this.beforeExectue(interaction, element);
      if (shouldReturn) return;

      await element.execute(interaction);
    } catch (error) {
      await this.discord.handleError(toError(error), interaction, [], element.metadata);
    }
  }

  protected registerElement(
    id: string,
    extension: ElementData,
    aliases: readonly string[] = [],
    source: string = 'programmatic'
  ): void {
    this.#elements.register(id, extension, aliases, source);
  }

  loadElement(element: ElementData, source: string = 'programmatic'): void {
    this.loadElementsGenericRegister(source, element, source);
  }

  unregisterSource(source: string): number {
    return this.#elements.unregisterSource(source);
  }

  protected loadElementsGenericRegister(file: string, element: ElementData, source: string = 'programmatic') {
    if (!BasicInteractionMetadata.is(element.metadata)) {
      return console.warn(`Tried loading a generic element but it wasn\'t generic. ${file}`);
    }
    element.metadata.ids.forEach((id) => this.registerElement(id, element, [], source));
  }

  protected async loadElementsGeneric(folder: string) {
    this.#elements.clear();
    const modules = await loadExtensionModules<ElementData, DiscordManager>(
      new URL(`../${folder}/`, import.meta.url),
      this.discord
    );
    for (const { extension: element, source } of modules) this.loadElementsGenericRegister(source, element);
  }

  abstract loadElements(): Promise<unknown>;

  async checkPermission(interaction: BaseInteraction, permission: InteractionPermission) {
    const [isApplicationOwnerCheck, isAdminMemberCheck, isStaffMemberCheck] = await Promise.all([
      permission === InteractionPermission.Owner ? isApplicationOwner(interaction.user) : false,
      permission === InteractionPermission.Admin ? isAdminMember(interaction.member) : false,
      permission === InteractionPermission.Staff ? isStaffMember(interaction.member) : false
    ]);

    const checks: Array<[boolean, string]> = [
      [
        permission === InteractionPermission.Owner && !isApplicationOwnerCheck,
        "You don't have permission to use this command. You are required to own the bot."
      ],
      [
        permission === InteractionPermission.Admin && !isAdminMemberCheck,
        "You don't have permission to use this command. You are required to be an admin."
      ],
      [
        permission === InteractionPermission.Staff && !isStaffMemberCheck,
        "You don't have permission to use this command. You are required to be apart of the Staff Team."
      ]
    ];

    for (const [failed, message] of checks) if (failed) throw new HypixelDiscordGuildChatBridgeError(message);
  }

  checkInteractionFlags(_interaction: Interaction, _flags: InteractionFlag[]) {
    const checks: Array<[boolean, string]> = [];

    for (const [failed, message] of checks) if (failed) throw new HypixelDiscordGuildChatBridgeError(message);
  }

  get elements(): readonly ElementData[] {
    return this.#elements.values();
  }

  getElement<Element = ElementData>(id: string): Element | undefined {
    return this.#elements.get(id) as Element | undefined;
  }
}

export default BaseInteractionHandler;
