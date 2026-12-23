import { eventBus } from './events/EventBus.ts';
import type { EventListener, EventName, LifecycleState } from 'Hypixel-Discord-Guild-Chat-Bridge/Types';

abstract class BaseManager {
  readonly #events: (() => void)[] = [];

  protected subscribe<Event extends EventName>(event: Event, listener: EventListener<Event>): () => void {
    const sub = eventBus.on(event, listener);
    const unsubscribe = (): void => {
      sub();
      const index = this.#events.indexOf(unsubscribe);
      if (index !== -1) this.#events.splice(index, 1);
    };
    this.#events.push(unsubscribe);
    return unsubscribe;
  }

  protected stopEvents(): void {
    for (const stop of this.#events.splice(0)) stop();
  }

  protected state: LifecycleState = 'idle';
  abstract start(): Promise<void>;
  abstract stop(): Promise<void>;
}

export default BaseManager;
