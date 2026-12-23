import BaseInteractionHandler from '../private/BaseInteractionHandler.ts';
import { type CacheType, type ContextMenuCommandInteraction, MessageFlags } from 'discord.js';
import { InteractionResponse } from 'Hypixel-Discord-Guild-Chat-Bridge/Types';
import type DiscordContextMenu from '../private/interactions/contextMenus/DiscordContextMenu.ts';

class ContextMenuHandler extends BaseInteractionHandler<
  ContextMenuCommandInteraction,
  DiscordContextMenu<ContextMenuCommandInteraction>
> {
  override getRawIdFromInteraction(interaction: ContextMenuCommandInteraction) {
    return `${interaction.commandType}:${interaction.commandName}`;
  }

  override async handleResponse(
    interaction: ContextMenuCommandInteraction,
    element: DiscordContextMenu<ContextMenuCommandInteraction>
  ) {
    if (element.metadata.response === InteractionResponse.None) return;
    await interaction.deferReply({
      flags: element.metadata.response === InteractionResponse.Ephemeral ? MessageFlags.Ephemeral : undefined
    });
  }

  protected override loadElementsGenericRegister(
    _file: string,
    element: DiscordContextMenu<ContextMenuCommandInteraction<CacheType>>
  ): void {
    this.registerElement(`${element.metadata.toJSON().type}:${element.metadata.name}`, element);
  }

  override async loadElements() {
    await this.loadElementsGeneric('contextMenus');
    console.discord(`Successfully loaded ${this.elements.length} context menus(s).`);
  }
}

export default ContextMenuHandler;
