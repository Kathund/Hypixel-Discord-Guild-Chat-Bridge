class ExtensionRegistrationError extends Error {
  constructor(
    readonly source: string,
    message: string
  ) {
    super(`${source}: ${message}`);
    this.name = 'ExtensionRegistrationError';
  }
}

export default ExtensionRegistrationError;
