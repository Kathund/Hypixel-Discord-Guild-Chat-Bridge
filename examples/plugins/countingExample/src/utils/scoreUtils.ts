import { ButtonStyle } from 'discord.js';
import { PatchedButtonBuilder } from 'Hypixel-Discord-Guild-Chat-Bridge/Discord';
import type { ScoreData } from '../types/score.ts';

export function getScoreButtons({ currentScore, changeAmount }: ScoreData): PatchedButtonBuilder[] {
  return [
    new PatchedButtonBuilder()
      .setCustomId('modifyScore:decrement')
      .setLabel(`-${changeAmount}`)
      .setStyle(ButtonStyle.Danger),
    new PatchedButtonBuilder().setCustomId(`setScoreData:${currentScore}:${changeAmount}`).setLabel(`${currentScore}`),
    new PatchedButtonBuilder()
      .setCustomId('modifyScore:increment')
      .setLabel(`+${changeAmount}`)
      .setStyle(ButtonStyle.Success)
  ];
}
