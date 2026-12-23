import ConfigPath from '../../configPath.ts';
import {
  type APITextInputComponent,
  ButtonBuilder,
  ButtonStyle,
  ContainerBuilder,
  type HexColorString,
  type RGBTuple,
  TextInputBuilder,
  TextInputStyle
} from 'discord.js';
import { ConfigDiscordEmbedsColors } from 'Hypixel-Discord-Guild-Chat-Bridge/Types';
import { hexToRgb } from 'Hypixel-Discord-Guild-Chat-Bridge/Utils';
import { readFileSync } from 'node:fs';
import type { BaseDatabaseItem, DatabaseItemName } from 'Hypixel-Discord-Guild-Chat-Bridge/Types';

const config = JSON.parse(readFileSync(ConfigPath, 'utf-8'));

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
    if (typeof color === 'string') {
      return super.setAccentColor(hexToRgb(color as HexColorString));
    }
    return super.setAccentColor(color);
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

export class PatchedTextInputBuilder extends TextInputBuilder {
  override toJSON(): APITextInputComponent {
    if (this.data.style === undefined) this.setStyle(TextInputStyle.Short);
    return super.toJSON();
  }
}
