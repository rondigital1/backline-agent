import { z } from "zod";

const nodeEnvironments = ["development", "test", "production"] as const;
const appEnvironments = [
  "local",
  "development",
  "test",
  "staging",
  "production"
] as const;
const databaseSslModes = ["disable", "prefer", "require"] as const;
const aiProviders = ["none", "openai", "anthropic"] as const;
const logLevels = ["debug", "info", "warn", "error"] as const;

declare const sensitiveStringBrand: unique symbol;

export type SensitiveString = string & {
  readonly [sensitiveStringBrand]: "sensitive";
};

export type NodeEnvironment = (typeof nodeEnvironments)[number];
export type AppEnvironment = (typeof appEnvironments)[number];
export type LogLevel = (typeof logLevels)[number];

export interface ConfigIssue {
  readonly variable: string;
  readonly message: string;
}

export interface RuntimeConfig {
  readonly appName: string;
  readonly appEnv: AppEnvironment;
  readonly nodeEnv: NodeEnvironment;
  readonly isProduction: boolean;
}

export interface WebConfig {
  readonly baseUrl: string | undefined;
  readonly port: number;
}

export interface WorkerConfig {
  readonly enabled: boolean;
  readonly concurrency: number;
}

export interface DatabaseConfig {
  readonly url: SensitiveString | undefined;
  readonly migrationUrl: SensitiveString | undefined;
  readonly directUrl: SensitiveString | undefined;
  readonly sslMode: (typeof databaseSslModes)[number];
}

export interface ProviderConfig {
  readonly ticketmasterApiKey: SensitiveString | undefined;
  readonly spotifyClientId: string | undefined;
  readonly spotifyClientSecret: SensitiveString | undefined;
}

export interface AiConfig {
  readonly provider: (typeof aiProviders)[number];
  readonly apiKey: SensitiveString | undefined;
  readonly model: string | undefined;
}

export interface ObservabilityConfig {
  readonly logLevel: LogLevel;
  readonly serviceName: string;
  readonly otelExporterOtlpEndpoint: string | undefined;
  readonly sentryDsn: SensitiveString | undefined;
}

export interface AppConfig {
  readonly runtime: RuntimeConfig;
  readonly web: WebConfig;
  readonly worker: WorkerConfig;
  readonly database: DatabaseConfig;
  readonly providers: ProviderConfig;
  readonly ai: AiConfig;
  readonly observability: ObservabilityConfig;
}

type EnvironmentSource = Record<string, string | undefined>;

const emptyStringToUndefined = (value: unknown): unknown => {
  if (typeof value === "string" && value.trim() === "") {
    return undefined;
  }

  return value;
};

const optionalString = z.preprocess(
  emptyStringToUndefined,
  z.string().min(1).optional()
);

const optionalUrl = z.preprocess(
  emptyStringToUndefined,
  z.string().url().optional()
);

const optionalSensitiveString = z.preprocess(
  emptyStringToUndefined,
  z
    .string()
    .min(1)
    .transform((value) => value as SensitiveString)
    .optional()
);

const optionalSensitiveUrl = z.preprocess(
  emptyStringToUndefined,
  z
    .string()
    .url()
    .transform((value) => value as SensitiveString)
    .optional()
);

const numberFromEnv = (defaultValue: number) =>
  z.preprocess(
    emptyStringToUndefined,
    z.coerce.number().int().positive().default(defaultValue)
  );

const portFromEnv = z.preprocess(
  emptyStringToUndefined,
  z.coerce.number().int().min(1).max(65535).default(3000)
);

const booleanFromEnv = (defaultValue: boolean) =>
  z.preprocess((value) => {
    const normalized = emptyStringToUndefined(value);

    if (typeof normalized !== "string") {
      return normalized;
    }

    const booleanValue = normalized.toLowerCase();

    if (booleanValue === "true") {
      return true;
    }

    if (booleanValue === "false") {
      return false;
    }

    return normalized;
  }, z.boolean().default(defaultValue));

const environmentSchema = z.object({
  APP_ENV: z.preprocess(emptyStringToUndefined, z.enum(appEnvironments)),
  APP_NAME: z.preprocess(
    emptyStringToUndefined,
    z.string().min(1).default("events-ticket-agent")
  ),
  NODE_ENV: z.preprocess(
    emptyStringToUndefined,
    z.enum(nodeEnvironments).default("development")
  ),
  WEB_BASE_URL: optionalUrl,
  WEB_PORT: portFromEnv,
  WORKER_ENABLED: booleanFromEnv(false),
  WORKER_CONCURRENCY: numberFromEnv(1),
  DATABASE_URL: optionalSensitiveUrl,
  MIGRATION_DATABASE_URL: optionalSensitiveUrl,
  DIRECT_URL: optionalSensitiveUrl,
  DATABASE_SSL_MODE: z.preprocess(
    emptyStringToUndefined,
    z.enum(databaseSslModes).default("prefer")
  ),
  TICKETMASTER_API_KEY: optionalSensitiveString,
  SPOTIFY_CLIENT_ID: optionalString,
  SPOTIFY_CLIENT_SECRET: optionalSensitiveString,
  AI_PROVIDER: z.preprocess(
    emptyStringToUndefined,
    z.enum(aiProviders).default("none")
  ),
  AI_API_KEY: optionalSensitiveString,
  AI_MODEL: optionalString,
  LOG_LEVEL: z.preprocess(
    emptyStringToUndefined,
    z.enum(logLevels).default("info")
  ),
  OTEL_EXPORTER_OTLP_ENDPOINT: optionalUrl,
  SENTRY_DSN: optionalSensitiveUrl
});

export class ConfigError extends Error {
  readonly issues: readonly ConfigIssue[];

  constructor(issues: readonly ConfigIssue[]) {
    const variables = issues.map((issue) => issue.variable).join(", ");

    super(`Invalid environment configuration: ${variables}`);
    this.name = "ConfigError";
    this.issues = issues;
  }
}

export const loadConfig = (
  environment: EnvironmentSource = process.env
): AppConfig => {
  const parsedEnvironment = environmentSchema.safeParse(environment);

  if (!parsedEnvironment.success) {
    throw new ConfigError(toConfigIssues(parsedEnvironment.error.issues));
  }

  const env = parsedEnvironment.data;

  return {
    runtime: {
      appName: env.APP_NAME,
      appEnv: env.APP_ENV,
      nodeEnv: env.NODE_ENV,
      isProduction: env.NODE_ENV === "production" || env.APP_ENV === "production"
    },
    web: {
      baseUrl: env.WEB_BASE_URL,
      port: env.WEB_PORT
    },
    worker: {
      enabled: env.WORKER_ENABLED,
      concurrency: env.WORKER_CONCURRENCY
    },
    database: {
      url: env.DATABASE_URL,
      migrationUrl: env.MIGRATION_DATABASE_URL,
      directUrl: env.DIRECT_URL,
      sslMode: env.DATABASE_SSL_MODE
    },
    providers: {
      ticketmasterApiKey: env.TICKETMASTER_API_KEY,
      spotifyClientId: env.SPOTIFY_CLIENT_ID,
      spotifyClientSecret: env.SPOTIFY_CLIENT_SECRET
    },
    ai: {
      provider: env.AI_PROVIDER,
      apiKey: env.AI_API_KEY,
      model: env.AI_MODEL
    },
    observability: {
      logLevel: env.LOG_LEVEL,
      serviceName: env.APP_NAME,
      otelExporterOtlpEndpoint: env.OTEL_EXPORTER_OTLP_ENDPOINT,
      sentryDsn: env.SENTRY_DSN
    }
  };
};

export const getConfig = (): AppConfig => loadConfig();

const toConfigIssues = (issues: readonly z.core.$ZodIssue[]): ConfigIssue[] => {
  const seenVariables = new Set<string>();
  const configIssues: ConfigIssue[] = [];

  for (const issue of issues) {
    const variable = issue.path[0]?.toString() ?? "UNKNOWN";

    if (seenVariables.has(variable)) {
      continue;
    }

    seenVariables.add(variable);
    configIssues.push({
      variable,
      message: "Invalid or missing value"
    });
  }

  return configIssues;
};
