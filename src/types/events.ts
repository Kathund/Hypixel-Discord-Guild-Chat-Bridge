import type { MinecraftEventMap } from 'Hypixel-Discord-Guild-Chat-Bridge/Types';

export type EventMap = MinecraftEventMap;

export type EventName = keyof EventMap;
export type EventListener<Event extends EventName> = (payload: EventMap[Event]) => Promise<void> | void;
