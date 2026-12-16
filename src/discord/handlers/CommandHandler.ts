import BaseInteractionHandler from '../private/BaseInteractionHandler.ts';
import HypixelDiscordGuildChatBridgeError from '../../private/error.ts';
import { type AutocompleteInteraction, type ChatInputCommandInteraction, MessageFlags, REST, Routes } from 'discord.js';
import { InteractionResponse, type InteractionWithGuild } from '../../types/discord.ts';
import { isInteractionInsideOfGuild } from '../../utils/discordUtils.ts';
import { toCamelCase, upperFirst } from '../../utils/stringUtils.ts';
import { toError } from '../../utils/errorUtils.ts';
import type DiscordCommand from '../private/interactions/commands/DiscordCommand.ts';

class CommandHandler extends BaseInteractionHandler<ChatInputCommandInteraction, DiscordCommand> {
  override getRawIdFromInteraction(interaction: ChatInputCommandInteraction) {
    return interaction.commandName;
  }

  override async handleResponse(interaction: ChatInputCommandInteraction, element: DiscordCommand) {
    if (element.metadata.response === InteractionResponse.None) return;
    await interaction.deferReply({ flags: element.shouldEphemeral(interaction) ? MessageFlags.Ephemeral : undefined });
  }

  override async beforeExectue(
    interaction: InteractionWithGuild<ChatInputCommandInteraction>,
    element: DiscordCommand
  ): Promise<boolean> {
    const subcommand = this.checkForSubcommand(interaction);
    if (subcommand) {
      const funcName = `execute${upperFirst(toCamelCase(subcommand))}`;
      const stupidCommand = element as any;
      if (typeof stupidCommand[funcName] === 'function') {
        await stupidCommand[funcName](interaction);
        return true;
      }
    }
    return false;
  }

  private checkForSubcommand(interaction: ChatInputCommandInteraction): string | null {
    try {
      return interaction.options.getSubcommand(true);
    } catch {
      return null;
    }
  }

  async onAutocomplete(interaction: AutocompleteInteraction) {
    const element = this.getElement(interaction.commandName);
    if (!element) return;
    try {
      if (!isInteractionInsideOfGuild(interaction)) {
        throw new HypixelDiscordGuildChatBridgeError('Please run this interaction inside of a guild');
      }
      if (element.metadata.fetchGuildMember) {
        interaction.member = await interaction.guild.members.fetch(interaction.user.id);
      }

      const hasPermission = await this.checkPermission(interaction, element.metadata.permission).catch(
        (error: HypixelDiscordGuildChatBridgeError) => error.message
      );
      if (hasPermission) return await interaction.respond([{ name: hasPermission, value: 'missingPermission' }]);

      const options = await element.autocomplete(interaction);
      if (options.length === 0) options.push({ name: 'No choices found', value: 'UNKNOWN' });
      const focusedOption = interaction.options.getFocused(true);
      await interaction.respond(
        options
          .filter((choice) => choice.name.toLowerCase().startsWith(focusedOption.value.toLowerCase()))
          .slice(0, 25)
          .map((choice) => ({ name: choice.name, value: choice.value ?? choice.name }))
      );
    } catch (error) {
      await this.discord.handleError(toError(error), interaction, [], element.metadata);
    }
  }

  override loadElementsGenericRegister(_file: string, element: DiscordCommand, source: string = 'programmatic'): void {
    this.registerElement(element.metadata.name, element, [], source);
  }

  override async loadElements() {
    await this.loadElementsGeneric('commands');
    console.discord(`Successfully loaded ${this.elements.length} command(s).`);
  }

  async deployRegisteredCommands(): Promise<void> {
    const rest = new REST({ version: '10' }).setToken(this.discord.application.config.discord.token);
    const clientId = Buffer.from(
      this.discord.application.config.discord.token.split('.')?.[0] || 'UNKNOWN',
      'base64'
    ).toString('ascii');

    const commands = this.elements.map((command) => command.metadata.toJSON());
    const contextMenus = this.discord.contextMenuHandler.elements.map((contextMenu) => contextMenu.metadata.toJSON());

    await rest
      .put(Routes.applicationGuildCommands(clientId, this.discord.application.config.discord.serverId), {
        body: [...commands, ...contextMenus]
      })
      .then(() =>
        console.discord(
          `Successfully reloaded ${[...commands, contextMenus].length} application guilds command(s) into ${this.discord.application.config.discord.serverId}.`
        )
      );
  }
}

export default CommandHandler;
