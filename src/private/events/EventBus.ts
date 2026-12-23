import { toError } from 'Hypixel-Discord-Guild-Chat-Bridge/Utils';
import type { EventListener, EventMap, EventName } from 'Hypixel-Discord-Guild-Chat-Bridge/Types';

class EventBus {
  readonly #listeners = new Map<EventName, Set<(payload: never) => Promise<void> | void>>();

  on<Event extends EventName>(event: Event, listener: EventListener<Event>): () => void {
    const listeners = this.#listeners.get(event) ?? new Set();
    listeners.add(listener as (payload: never) => Promise<void> | void);
    this.#listeners.set(event, listeners);
    return () => listeners.delete(listener as (payload: never) => Promise<void> | void);
  }

  async publish<Event extends EventName>(event: Event, payload: EventMap[Event]): Promise<void> {
    const listeners = this.#listeners.get(event);
    if (!listeners) return;
    const results = await Promise.allSettled(
      [...listeners].map((listener) => Promise.resolve().then(() => listener(payload as never)))
    );
    const rejected = results.find((result): result is PromiseRejectedResult => result.status === 'rejected');
    if (rejected) throw toError(rejected.reason);
  }
}

export const eventBus = new EventBus();

export default EventBus;
