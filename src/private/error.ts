class HypixelDiscordGuildChatBridgeError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'HypixelDiscordGuildChatBridgeError';
  }

  override toString() {
    return this.message;
  }
}

export default HypixelDiscordGuildChatBridgeError;
