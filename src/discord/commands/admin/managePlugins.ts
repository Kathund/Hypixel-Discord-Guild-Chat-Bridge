import DiscordCommand from '../../private/interactions/commands/DiscordCommand.ts';
import DiscordCommandMetadata from '../../private/interactions/commands/DiscordCommandMetadata.ts';
import { type ChatInputCommandInteraction, PermissionFlagsBits } from 'discord.js';
import { HypixelDiscordGuildChatBridgeError } from 'Hypixel-Discord-Guild-Chat-Bridge/Core';
import { InteractionResponse, type InteractionWithGuild } from 'Hypixel-Discord-Guild-Chat-Bridge/Types';

class ManagePluginsCommand extends DiscordCommand {
  override readonly metadata = new DiscordCommandMetadata()
    .setName('manage-plugins')
    .setDescription('Manage the plugins loaded into the bot')
    .addSubcommand((option) =>
      option
        .setName('view')
        .setDescription('View a loaded plugin')
        .addStringOption((option) =>
          option.setName('plugin-id').setDescription('The plugin id').setRequired(true).setAutocomplete(true)
        )
    )
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild)
    .setResponse(InteractionResponse.Ephemeral);

  async executeView(interaction: InteractionWithGuild<ChatInputCommandInteraction>) {
    const id = interaction.options.getString('plugin-id', true);
    const plugin = this.discord.application.database.getPlugin(id);
    if (!plugin) throw new HypixelDiscordGuildChatBridgeError('Could not find this plugin?');
    await interaction.followUp(plugin.toMessageData());
  }

  override execute(_interaction: ChatInputCommandInteraction): Promise<any> {
    throw new HypixelDiscordGuildChatBridgeError('Invalid subcommand found');
  }
}

export default ManagePluginsCommand;
