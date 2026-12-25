import ConfigPath from '../../configPath.ts';
import {
  type APIEmbed,
  type APIEmbedField,
  type APILabelComponent,
  type APITextDisplayComponent,
  type APITextInputComponent,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  ChannelSelectMenuBuilder,
  type ColorResolvable,
  ContainerBuilder,
  EmbedBuilder,
  type EmbedData,
  type HexColorString,
  LabelBuilder,
  ModalBuilder,
  type RGBTuple,
  type RestOrArray,
  SeparatorBuilder,
  StringSelectMenuBuilder,
  StringSelectMenuOptionBuilder,
  TextDisplayBuilder,
  TextInputBuilder,
  TextInputStyle,
  UserSelectMenuBuilder
} from 'discord.js';
import { ConfigDiscordEmbedsColors } from 'Hypixel-Discord-Guild-Chat-Bridge/Types';
import { EmbedStyles } from 'Hypixel-Discord-Guild-Chat-Bridge/Core';
import { formatNumber, getDevData, hexToRgb, titleCaseFromCamel } from 'Hypixel-Discord-Guild-Chat-Bridge/Utils';
import { readFileSync } from 'node:fs';
import type {
  BaseDatabaseItem,
  DatabaseItemName,
  DevData,
  DevName,
  EmbedStyleData,
  EmbedStyleName,
  PatchedEmbedBuilderField
} from 'Hypixel-Discord-Guild-Chat-Bridge/Types';
import type { BasePlugin } from 'Hypixel-Discord-Guild-Chat-Bridge/Plugins';
import type { FullDatabasePlugin } from 'Hypixel-Discord-Guild-Chat-Bridge/Database';

const config = JSON.parse(readFileSync(ConfigPath, 'utf-8'));

export class PatchedTextDisplayBuilder extends TextDisplayBuilder {
  override setContent(content: string | string[]): this {
    return super.setContent(Array.isArray(content) ? content.join('\n') : content);
  }
}

export class PatchedContainerBuilder extends ContainerBuilder {
  constructor() {
    super();
    this.setAccentColor('Pink');
  }

  override setAccentColor(color?: ConfigDiscordEmbedsColors | HexColorString | RGBTuple | number): this {
    if (ConfigDiscordEmbedsColors.safeParse(color).success) {
      return super.setAccentColor(
        hexToRgb(config.discord.embeds.colors[color as ConfigDiscordEmbedsColors] as HexColorString)
      );
    }
    if (typeof color === 'string') return super.setAccentColor(hexToRgb(color as HexColorString));
    return super.setAccentColor(color);
  }

  override addTextDisplayComponents(
    ...components: RestOrArray<
      | APITextDisplayComponent
      | PatchedTextDisplayBuilder
      | ((builder: PatchedTextDisplayBuilder) => PatchedTextDisplayBuilder)
    >
  ): this {
    const normalized = components.flat().map((component) => {
      if (typeof component === 'function') return component(new PatchedTextDisplayBuilder());
      if (component instanceof PatchedTextDisplayBuilder) return component;
      return new PatchedTextDisplayBuilder(component);
    });
    super.addTextDisplayComponents(...normalized);
    return this;
  }
}

export class PatchedTextInputBuilder extends TextInputBuilder {
  override setValue(value: string | undefined): this {
    if (value === undefined) return this;
    return super.setValue(value);
  }

  override setMinLength(minLength: number | undefined): this {
    if (minLength === undefined) return this;
    return super.setMinLength(minLength);
  }

  override setMaxLength(maxLength: number | undefined): this {
    if (maxLength === undefined) return this;
    return super.setMaxLength(maxLength);
  }

  override setRequired(required?: boolean | undefined): this {
    if (required === undefined) return super.setRequired(false);
    return super.setRequired(required);
  }

  override toJSON(): APITextInputComponent {
    if (this.data.style === undefined) this.setStyle(TextInputStyle.Short);
    return super.toJSON();
  }
}

export class PatchedChannelSelectMenuBuilder extends ChannelSelectMenuBuilder {
  override setMinValues(minValues: number | undefined): this {
    if (minValues === undefined) return this;
    return super.setMinValues(minValues);
  }

  override setMaxValues(maxValues: number | undefined): this {
    if (maxValues === undefined) return this;
    return super.setMaxValues(maxValues);
  }

  override setRequired(required?: boolean | undefined): this {
    if (required === undefined) return super.setRequired(false);
    return super.setRequired(required);
  }
}

export class PatchedUserSelectMenuBuilder extends UserSelectMenuBuilder {
  override setMinValues(minValues: number | undefined): this {
    if (minValues === undefined) return this;
    return super.setMinValues(minValues);
  }

  override setMaxValues(maxValues: number | undefined): this {
    if (maxValues === undefined) return this;
    return super.setMaxValues(maxValues);
  }

  override setRequired(required?: boolean | undefined): this {
    if (required === undefined) return super.setRequired(false);
    return super.setRequired(required);
  }
}

export class PatchedLabelBuilder extends LabelBuilder {
  override setTextInputComponent(input: PatchedTextInputBuilder): this {
    return super.setTextInputComponent(input);
  }

  override setChannelSelectMenuComponent(input: ChannelSelectMenuBuilder): this {
    return super.setChannelSelectMenuComponent(input);
  }

  override setUserSelectMenuComponent(input: PatchedUserSelectMenuBuilder): this {
    return super.setUserSelectMenuComponent(input);
  }
}

export class PatchedModalBuilder extends ModalBuilder {
  override addLabelComponents(
    ...components: RestOrArray<
      APILabelComponent | PatchedLabelBuilder | ((builder: PatchedLabelBuilder) => PatchedLabelBuilder)
    >
  ): this {
    const normalized = components.flat();
    for (const component of normalized) {
      if (typeof component === 'function') super.addLabelComponents(component(new PatchedLabelBuilder()));
      else super.addLabelComponents(component);
    }

    return this;
  }

  override setLabelComponents(
    ...components: RestOrArray<
      APILabelComponent | PatchedLabelBuilder | ((builder: PatchedLabelBuilder) => PatchedLabelBuilder)
    >
  ): this {
    const normalized = components.flat();
    this.spliceLabelComponents(0, this.components.length);
    return this.addLabelComponents(...normalized);
  }
}

export function ViewSourceCodeButton(): ButtonBuilder {
  return new ButtonBuilder()
    .setStyle(ButtonStyle.Link)
    .setLabel('View Source Code')
    .setURL('https://github.com/Kathund/Hypixel-Discord-Guild-Chat-Bridge/');
}

export function CreateRefreshDataButton(type: DatabaseItemName, id: BaseDatabaseItem['id']): ButtonBuilder {
  return new ButtonBuilder()
    .setStyle(ButtonStyle.Secondary)
    .setLabel('Refresh')
    .setCustomId(`refreshData:${type}:${id}`);
}

export function CreateViewJSONButton(type: DatabaseItemName, id: BaseDatabaseItem['id']): ButtonBuilder {
  return new ButtonBuilder()
    .setStyle(ButtonStyle.Secondary)
    .setLabel('View JSON')
    .setCustomId(`viewJSON:${type}:${id}`);
}

export class PatchedEmbedBuilder extends EmbedBuilder {
  static embedDescriptionLimit = 4096;
  constructor(data?: EmbedData | APIEmbed) {
    super(data);
    if (data) return;
    this.setTimestamp();
    this.setStyle('Generic');
  }

  override setColor(color: ConfigDiscordEmbedsColors | ColorResolvable | null): this {
    if (ConfigDiscordEmbedsColors.safeParse(color).success) {
      return super.setColor(config.discord.embeds.colors[color as ConfigDiscordEmbedsColors] as ColorResolvable);
    }
    return super.setColor(color as ColorResolvable);
  }

  setDevFooter(data: DevName | DevData | null, message: string = 'Consider checking out /information'): this {
    if (data === null) return this.setFooter(null);
    const dev = getDevData(data);
    const { displayName, discord, avatarURL } = dev;
    const username = discord ? `@${discord.username}` : displayName;
    return this.setFooter({ text: `by ${username} | ${message}`, iconURL: avatarURL });
  }

  setStyle(data: EmbedStyleName | EmbedStyleData): this {
    const { title, author, description, color, footer, footerMessage, timestamp } = (
      typeof data === 'string' ? EmbedStyles[data] : data
    ) as EmbedStyleData;
    this.setTitle(title ?? null);
    this.setAuthor(author ?? null);
    this.setDescription(description ?? null);
    this.setColor(color ?? null);
    this.setDevFooter(footer ?? null, footerMessage);
    this.setTimestamp(timestamp === 'Now' ? Date.now() : (timestamp ?? null));
    return this;
  }

  override setFields(...fields: RestOrArray<APIEmbedField>): this;
  override setFields(...fields: RestOrArray<PatchedEmbedBuilderField>): this;
  override setFields(...fields: RestOrArray<APIEmbedField | PatchedEmbedBuilderField>): this {
    const normalizedFields = Array.isArray(fields[0]) ? fields[0] : fields;
    return super.setFields(normalizedFields.map((field) => this.formatField(field as PatchedEmbedBuilderField)));
  }

  override addFields(...fields: RestOrArray<APIEmbedField>): this;
  override addFields(...fields: RestOrArray<PatchedEmbedBuilderField>): this;
  override addFields(...fields: RestOrArray<APIEmbedField | PatchedEmbedBuilderField>): this {
    const normalizedFields = Array.isArray(fields[0]) ? fields[0] : fields;
    return super.addFields(normalizedFields.map((field) => this.formatField(field as PatchedEmbedBuilderField)));
  }

  get fields(): APIEmbedField[] {
    return this.toJSON().fields ?? [];
  }

  private formatField(data: PatchedEmbedBuilderField): APIEmbedField {
    return { name: data.name, value: this.formatFieldValue(data), inline: data.inline };
  }

  private formatFieldValue({ value, format }: PatchedEmbedBuilderField): string {
    if (format === 'Small Block') {
      return `\`${value}\``;
    } else if (format === 'Block') {
      return `\`\`\`${value}\`\`\``;
    } else if (format === 'Timestamp') {
      return `<t:${value}:F> (<t:${value}:R>)`;
    } else if (format === 'Boolean') {
      return value ? ':white_check_mark: Yes' : ':x: No';
    } else if (format === 'Discord User') {
      return typeof value === 'string'
        ? `<@${value}> (\`${value}\`)`
        : `\`@${value.username}\` (\`${value.id}\`) <@${value.id}>`;
    } else if (format === 'Discord Role') {
      return typeof value === 'string'
        ? `<@&${value}> (\`${value}\`)`
        : `\`@${value.name}\` (\`${value.id}\`) <@&${value.id}>`;
    } else if (format === 'Discord Channel') {
      return typeof value === 'string'
        ? `<#${value}> (\`${value}\`)`
        : `\`${'name' in value ? value.name : 'UNKNOWN'}\` (\`${value.id}\`) <#${value.id}>`;
    } else if (format === 'Discord Guild') {
      return typeof value === 'string' ? `\`${value}\`` : `\`@${value.name}\` (\`${value.id}\`)`;
    } else if (format === 'Number') {
      return formatNumber(value);
    } else if (format === 'Number Block') {
      return `\`\`\`${formatNumber(value)}\`\`\``;
    } else if (format === 'Number Small Block') {
      return `\`${formatNumber(value)}\``;
    }
    return String(value);
  }
}

export class WarningEmbed extends PatchedEmbedBuilder {
  constructor() {
    super();
    this.setStyle('Warning');
  }
}

export class ErrorEmbed extends PatchedEmbedBuilder {
  constructor() {
    super();
    this.setStyle('Error');
  }
}

export class SuccessEmbed extends PatchedEmbedBuilder {
  constructor() {
    super();
    this.setStyle('Success');
  }
}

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
