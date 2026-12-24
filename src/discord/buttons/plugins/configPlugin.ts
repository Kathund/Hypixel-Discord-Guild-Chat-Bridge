import BasicInteractionMetadata from '../../private/interactions/basic/BasicInteractionMetadata.ts';
import DiscordButton from '../../private/interactions/DiscordButton.ts';
import {
  ActionRowBuilder,
  type ButtonInteraction,
  MessageFlags,
  SeparatorBuilder,
  StringSelectMenuBuilder,
  StringSelectMenuOptionBuilder
} from 'discord.js';
import { HypixelDiscordGuildChatBridgeError } from 'Hypixel-Discord-Guild-Chat-Bridge/Core';
import { InteractionResponse, type InteractionWithGuild } from 'Hypixel-Discord-Guild-Chat-Bridge/Types';
import { PatchedContainerBuilder, PatchedTextDisplayBuilder } from '../../private/ComponentHelper.ts';
import { titleCaseFromCamel } from 'Hypixel-Discord-Guild-Chat-Bridge/Utils';

class ConfigPluginButton extends DiscordButton {
  override readonly metadata = new BasicInteractionMetadata('configPlugin')
    .setResponse(InteractionResponse.Ephemeral)
    .setFetchGuildMember(false);

  override async execute(interaction: InteractionWithGuild<ButtonInteraction>) {
    const [id] = this.getArgs(interaction);
    if (id === undefined) throw new HypixelDiscordGuildChatBridgeError('Could not find this plugin?');
    const plugin = this.discord.application.database.getPlugin(id);
    if (!plugin) throw new HypixelDiscordGuildChatBridgeError('Could not find this plugin?');
    if (!plugin.enabled) throw new HypixelDiscordGuildChatBridgeError('This plugin is disabled');
    const configOptions = plugin.plugin.metadata.config ?? [];
    if (configOptions.length === 0) throw new HypixelDiscordGuildChatBridgeError('This plugin has no config options');

    const container = new PatchedContainerBuilder().addTextDisplayComponents(
      new PatchedTextDisplayBuilder().setContent(`# Editing plugin config for ${plugin.plugin.metadata.name}`)
    );
    configOptions.forEach((option) => {
      const currentValue = this.discord.application.database.getPluginConfigValue(plugin.id, option);
      const displayValue = plugin.plugin.metadata.toHuman(option.name, currentValue);
      container
        .addSeparatorComponents(new SeparatorBuilder())
        .addTextDisplayComponents(
          new PatchedTextDisplayBuilder().setContent([
            `## ${titleCaseFromCamel(option.name)}`,
            option.description ?? 'No description provided.',
            `**Current value:** ${displayValue}`
          ])
        );
    });

    await interaction.followUp({
      components: [
        container,
        new ActionRowBuilder<StringSelectMenuBuilder>().addComponents(
          new StringSelectMenuBuilder()
            .setCustomId(interaction.customId)
            .setPlaceholder('Select an option')
            .setOptions(
              configOptions.map((option) =>
                new StringSelectMenuOptionBuilder()
                  .setLabel(titleCaseFromCamel(option.name))
                  .setValue(option.name)
                  .setDescription(option.description ?? 'No description provided.')
              )
            )
        )
      ],
      flags: MessageFlags.IsComponentsV2,
      allowedMentions: { parse: [] }
    });
  }
}

export default ConfigPluginButton;
