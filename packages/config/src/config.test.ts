import assert from "node:assert/strict";
import test from "node:test";

import { ConfigError, loadConfig } from "./config.js";

const validEnvironment = {
  APP_ENV: "local",
  APP_NAME: "events-ticket-agent",
  NODE_ENV: "test",
  WEB_BASE_URL: "http://localhost:3000",
  WEB_PORT: "3000",
  WORKER_ENABLED: "true",
  WORKER_CONCURRENCY: "2",
  DATABASE_URL: "postgres://user:password@localhost:5432/events",
  MIGRATION_DATABASE_URL: "postgres://user:password@localhost:5432/events_migrate",
  DIRECT_URL: "postgres://user:password@localhost:5432/events_direct",
  DATABASE_SSL_MODE: "require",
  TICKETMASTER_API_KEY: "ticketmaster-placeholder",
  SPOTIFY_CLIENT_ID: "spotify-client-id-placeholder",
  SPOTIFY_CLIENT_SECRET: "spotify-secret-placeholder",
  AI_PROVIDER: "none",
  AI_API_KEY: "ai-key-placeholder",
  AI_MODEL: "model-placeholder",
  LOG_LEVEL: "debug",
  OTEL_EXPORTER_OTLP_ENDPOINT: "http://localhost:4318",
  SENTRY_DSN: "https://public@example.com/1"
} satisfies Record<string, string>;

test("loads valid environment config", () => {
  const config = loadConfig(validEnvironment);

  assert.equal(config.runtime.appEnv, "local");
  assert.equal(config.runtime.nodeEnv, "test");
  assert.equal(config.runtime.isProduction, false);
  assert.equal(config.web.baseUrl, "http://localhost:3000");
  assert.equal(config.web.port, 3000);
  assert.equal(config.worker.enabled, true);
  assert.equal(config.worker.concurrency, 2);
  assert.equal(
    config.database.url,
    "postgres://user:password@localhost:5432/events"
  );
  assert.equal(
    config.database.migrationUrl,
    "postgres://user:password@localhost:5432/events_migrate"
  );
  assert.equal(
    config.database.directUrl,
    "postgres://user:password@localhost:5432/events_direct"
  );
  assert.equal(config.database.sslMode, "require");
  assert.equal(config.providers.ticketmasterApiKey, "ticketmaster-placeholder");
  assert.equal(config.providers.spotifyClientId, "spotify-client-id-placeholder");
  assert.equal(config.ai.provider, "none");
  assert.equal(config.observability.logLevel, "debug");
});

test("throws a sanitized error when a required variable is missing", () => {
  assert.throws(
    () => loadConfig({ NODE_ENV: "test" }),
    (error) => {
      assert.ok(error instanceof ConfigError);
      assert.match(error.message, /APP_ENV/);
      assert.doesNotMatch(error.message, /password|placeholder|secret/i);
      assert.deepEqual(error.issues, [
        {
          variable: "APP_ENV",
          message: "Invalid or missing value"
        }
      ]);
      return true;
    }
  );
});

test("rejects invalid enum, number, and URL values", () => {
  assert.throws(
    () =>
      loadConfig({
        ...validEnvironment,
        APP_ENV: "sandbox"
      }),
    /APP_ENV/
  );
  assert.throws(
    () =>
      loadConfig({
        ...validEnvironment,
        WEB_PORT: "not-a-number"
      }),
    /WEB_PORT/
  );
  assert.throws(
    () =>
      loadConfig({
        ...validEnvironment,
        WEB_BASE_URL: "not-a-url"
      }),
    /WEB_BASE_URL/
  );
});

test("uses safe defaults for optional runtime settings", () => {
  const config = loadConfig({ APP_ENV: "local" });

  assert.equal(config.runtime.appName, "events-ticket-agent");
  assert.equal(config.runtime.nodeEnv, "development");
  assert.equal(config.web.baseUrl, undefined);
  assert.equal(config.web.port, 3000);
  assert.equal(config.worker.enabled, false);
  assert.equal(config.worker.concurrency, 1);
  assert.equal(config.database.url, undefined);
  assert.equal(config.database.migrationUrl, undefined);
  assert.equal(config.database.directUrl, undefined);
  assert.equal(config.database.sslMode, "prefer");
  assert.equal(config.ai.provider, "none");
  assert.equal(config.observability.logLevel, "info");
});

test("does not include secret values in validation errors", () => {
  assert.throws(
    () =>
      loadConfig({
        ...validEnvironment,
        DATABASE_URL: "not-a-database-url"
      }),
    (error) => {
      assert.ok(error instanceof ConfigError);
      assert.match(error.message, /DATABASE_URL/);
      assert.doesNotMatch(error.message, /not-a-database-url/);
      return true;
    }
  );
});
