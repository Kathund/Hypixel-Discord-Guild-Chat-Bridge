import DiscordCommand from '../private/interactions/commands/DiscordCommand.ts';
import DiscordCommandMetadata from '../private/interactions/commands/DiscordCommandMetadata.ts';
import {
  ActionRowBuilder,
  type BaseMessageOptions,
  ButtonBuilder,
  ButtonStyle,
  type ChatInputCommandInteraction,
  MessageFlags,
  TextDisplayBuilder
} from 'discord.js';
import { CommonDevs, getParsedMiscCredits } from 'Hypixel-Discord-Guild-Chat-Bridge/Core';
import { DevTypes } from 'Hypixel-Discord-Guild-Chat-Bridge/Types';
import { PatchedContainerBuilder, ViewSourceCodeButton } from '../private/ComponentHelper.ts';
import { convertDevDataToName } from 'Hypixel-Discord-Guild-Chat-Bridge/Utils';
import type { InteractionWithGuild } from 'Hypixel-Discord-Guild-Chat-Bridge/Types';

class CreditsCommand extends DiscordCommand {
  override readonly metadata = new DiscordCommandMetadata()
    .setName('credits')
    .setDescription('Shows the credits of the people who make this possible');

  static CreditsComponent(ownerId: string): NonNullable<BaseMessageOptions['components']> {
    return [
      new PatchedContainerBuilder()
        .addTextDisplayComponents(new TextDisplayBuilder().setContent('# Credits'))
        .addTextDisplayComponents(
          ...DevTypes.filter((type) => Object.values(CommonDevs).filter((data) => data.type === type).length > 0).map(
            (type) =>
              new TextDisplayBuilder().setContent(
                [
                  `## ${type}`,
                  ...Object.values(CommonDevs)
                    .filter((data) => data.type === type)
                    .sort((a, b) => a.displayName.localeCompare(b.displayName))
                    .map(
                      (dev) =>
                        `${convertDevDataToName(dev, true)} - [Github](<https://github.com/${dev.githubUsername}>)`
                    )
                ].join('\n')
              )
          )
        )
        .addTextDisplayComponents(
          new TextDisplayBuilder().setContent(
            [
              '## Misc',
              'Below are some tools/projects that this bot utilizes to stay a float',
              ...getParsedMiscCredits()
            ].join('\n')
          )
        ),

      new ActionRowBuilder<ButtonBuilder>().addComponents(
        new ButtonBuilder()
          .setStyle(ButtonStyle.Secondary)
          .setLabel('View Information')
          .setCustomId(`viewInformation:${ownerId}`),
        ViewSourceCodeButton()
      )
    ];
  }

  override async execute(interaction: InteractionWithGuild<ChatInputCommandInteraction>) {
    await interaction.followUp({
      components: CreditsCommand.CreditsComponent(interaction.user.id),
      flags: MessageFlags.IsComponentsV2,
      allowedMentions: { parse: [] }
    });
  }
}

export default CreditsCommand;
