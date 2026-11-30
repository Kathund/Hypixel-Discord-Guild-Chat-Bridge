import type { CreditData, DevData } from '../types/application.ts';
import type { EmbedStyleData } from '../types/discord.ts';

export const EmbedStyles = {
  Generic: { color: 'Blue' },
  Warning: { author: { name: 'An Warning has occurred' }, color: 'Yellow', footer: 'Kathund' },
  Error: { author: { name: 'An Error has occurred' }, color: 'Red', footer: 'Kathund' },
  Success: { author: { name: 'Success' }, color: 'Green', footer: 'Kathund' },
  DataInfo: {
    title: 'Showing Data',
    color: 'Pink',
    footer: 'Kathund',
    footerMessage: 'Embed Last Updated',
    timestamp: 'Now'
  }
} satisfies Record<string, EmbedStyleData>;

export const CommonDevs = {
  Kathund: {
    displayName: 'Amber',
    githubUsername: 'kathund',
    type: 'Maintainer',
    avatarURL: 'https://kathund.dev/kathund.png',
    discord: { username: 'amber.rip', id: '1276524855445164098' },
    note: ':purple_heart:'
  }
} satisfies Record<string, DevData>;

export const MiscCredits: CreditData[] = [
  { name: 'discord.js', description: 'Handles the discord part of this project', link: 'discord.js.org' },
  {
    name: 'SkyblockAPI',
    description: 'Uses a lot of the Regex elements from SkyblockAPI',
    link: 'github.com/SkyblockAPI/SkyblockAPI'
  }
];

export function parseMiscCredit({ name, description, link }: CreditData): string {
  return `- **[${name}](<https://${link}>):** ${description}`;
}

export function parseMiscCredits(credits: CreditData[]): string[] {
  return credits.map((line) => parseMiscCredit(line));
}

export function getParsedMiscCredits(): string[] {
  return parseMiscCredits(MiscCredits);
}
