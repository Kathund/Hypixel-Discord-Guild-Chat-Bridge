import Application from 'Hypixel-Discord-Guild-Chat-Bridge/Application';
import { ActionRowBuilder, type BaseMessageOptions, ButtonBuilder, ButtonStyle } from 'discord.js';
import { CommonDevs, getParsedMiscCredits } from 'Hypixel-Discord-Guild-Chat-Bridge/Core';
import { DevTypes } from 'Hypixel-Discord-Guild-Chat-Bridge/Types';
import { PatchedContainerBuilder, PatchedTextDisplayBuilder } from 'Hypixel-Discord-Guild-Chat-Bridge/Discord';
import { convertDevDataToName } from 'Hypixel-Discord-Guild-Chat-Bridge/Utils';

export function ViewSourceCodeButton(): ButtonBuilder {
  return new ButtonBuilder()
    .setStyle(ButtonStyle.Link)
    .setLabel('View Source Code')
    .setURL('https://github.com/Kathund/Hypixel-Discord-Guild-Chat-Bridge/');
}

export function CreditsComponent(ownerId: string): NonNullable<BaseMessageOptions['components']> {
  return [
    new PatchedContainerBuilder()
      .addTextDisplayComponents(new PatchedTextDisplayBuilder().setContent('# Credits'))
      .addTextDisplayComponents(
        ...DevTypes.filter((type) => Object.values(CommonDevs).filter((data) => data.type === type).length > 0).map(
          (type) =>
            new PatchedTextDisplayBuilder().setContent([
              `## ${type}`,
              ...Object.values(CommonDevs)
                .filter((data) => data.type === type)
                .sort((a, b) => a.displayName.localeCompare(b.displayName))
                .map(
                  (dev) => `${convertDevDataToName(dev, true)} - [Github](<https://github.com/${dev.githubUsername}>)`
                )
            ])
        )
      )
      .addTextDisplayComponents(
        new PatchedTextDisplayBuilder().setContent([
          '## Misc',
          'Below are some tools/projects that this bot utilizes to stay a float',
          ...getParsedMiscCredits()
        ])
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

export function InformationComponent(ownerId: string): NonNullable<BaseMessageOptions['components']> {
  function formatInformation({
    name,
    value,
    format
  }: {
    name: string;
    value: string | number;
    format?: boolean;
  }): string {
    return `**${name}:** ${format !== false ? `\`${value}\`` : value}`;
  }

  const { commit, dirty, startTime } = Application.getRuntimeInformation();
  return [
    new PatchedContainerBuilder()
      .addTextDisplayComponents(
        new PatchedTextDisplayBuilder().setContent(`# ${Application.package.name}`),
        new PatchedTextDisplayBuilder().setContent(Application.package.description)
      )
      .addTextDisplayComponents(
        new PatchedTextDisplayBuilder().setContent([
          '## Runtime Info',
          ...[
            { name: 'Version', value: Application.package.version },
            { name: 'Online since', value: `<t:${startTime}:F> (<t:${startTime}:R>)`, format: false },
            { name: 'Git Hash', value: commit ?? 'UNKNOWN' },
            {
              name: 'Is Git Dirty',
              value: dirty !== null ? (dirty ? ':white_check_mark: Yes' : ':x: No') : 'UNKNOWN',
              format: false
            }
          ].map((line) => formatInformation(line))
        ])
      ),
    new ActionRowBuilder<ButtonBuilder>().addComponents(
      new ButtonBuilder()
        .setStyle(ButtonStyle.Secondary)
        .setLabel('View Credits')
        .setCustomId(`viewCredits:${ownerId}`),
      ViewSourceCodeButton()
    )
  ];
}
