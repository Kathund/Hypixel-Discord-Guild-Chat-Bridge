import { ButtonBuilder, ButtonStyle } from 'discord.js';
import type { ScoreData } from '../types/score.ts';

export function getScoreButtons({ currentScore, changeAmount }: ScoreData): ButtonBuilder[] {
  return [
    new ButtonBuilder().setCustomId('modifyScore:decrement').setLabel(`-${changeAmount}`).setStyle(ButtonStyle.Danger),
    new ButtonBuilder()
      .setCustomId(`setScoreData:${currentScore}:${changeAmount}`)
      .setLabel(`${currentScore}`)
      .setStyle(ButtonStyle.Secondary),
    new ButtonBuilder().setCustomId('modifyScore:increment').setLabel(`+${changeAmount}`).setStyle(ButtonStyle.Success)
  ];
}
