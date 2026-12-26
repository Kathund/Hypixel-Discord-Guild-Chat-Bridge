import { ActionRowBuilder, SeparatorBuilder, StringSelectMenuBuilder, StringSelectMenuOptionBuilder } from 'discord.js';
import { BasePlugin } from 'Hypixel-Discord-Guild-Chat-Bridge/Plugins';
import { PatchedContainerBuilder, PatchedTextDisplayBuilder } from 'Hypixel-Discord-Guild-Chat-Bridge/Discord';
import { titleCaseFromCamel } from 'Hypixel-Discord-Guild-Chat-Bridge/Utils';
import type { FullDatabasePlugin } from 'Hypixel-Discord-Guild-Chat-Bridge/Database';

export function CreatePluginConfigComponents(plugin: FullDatabasePlugin<BasePlugin<any>>) {
  const configOptions = plugin.plugin.metadata.config ?? [];
  const container = new PatchedContainerBuilder().addTextDisplayComponents(
    new PatchedTextDisplayBuilder().setContent(`# Editing plugin config for ${plugin.plugin.metadata.name}`)
  );
  configOptions.forEach((option) =>
    container
      .addSeparatorComponents(new SeparatorBuilder())
      .addTextDisplayComponents(
        new PatchedTextDisplayBuilder().setContent([
          `## ${titleCaseFromCamel(option.name)}`,
          option.description ?? 'No description provided.',
          `**Current value:** ${plugin.plugin.metadata.toHuman(option.name, plugin.getConfigValue(option))}`
        ])
      )
  );

  return [
    container,
    new ActionRowBuilder<StringSelectMenuBuilder>().addComponents(
      new StringSelectMenuBuilder()
        .setCustomId(`configPlugin:${plugin.plugin.metadata.id}`)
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
  ];
}
