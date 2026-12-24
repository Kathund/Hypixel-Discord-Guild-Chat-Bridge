CREATE TABLE plugin_config (
  id TEXT NOT NULL,
  lastUpdated INT NOT NULL DEFAULT 0,
  configKey TEXT NOT NULL,
  type INTEGER NOT NULL,
  value TEXT NOT NULL,
  PRIMARY KEY (id, configKey)
);
