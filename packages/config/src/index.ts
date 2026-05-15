export const configPackageName = "@events-ticket-agent/config" as const;

export {
  ConfigError,
  getConfig,
  loadConfig
} from "./config.js";

export type {
  AiConfig,
  AppConfig,
  AppEnvironment,
  ConfigIssue,
  DatabaseConfig,
  LogLevel,
  NodeEnvironment,
  ObservabilityConfig,
  ProviderConfig,
  SensitiveString,
  WebConfig,
  WorkerConfig
} from "./config.js";
