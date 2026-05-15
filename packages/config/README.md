# Config Package

Typed runtime configuration for apps and packages.

`loadConfig()` reads an environment object, validates it with Zod, and returns a grouped `AppConfig` object. `getConfig()` loads from `process.env`.

```ts
import { loadConfig } from "@events-ticket-agent/config";

const config = loadConfig(process.env);
```

## Groups

- `runtime`: app name, `APP_ENV`, `NODE_ENV`, and production flag.
- `web`: web app URL and port placeholders.
- `worker`: worker enablement and concurrency placeholders.
- `database`: runtime database URL, migration/direct URL placeholders, and SSL-mode placeholder.
- `providers`: future event and user-interest provider credentials.
- `ai`: future model provider placeholders.
- `observability`: log level and future telemetry placeholders.

## Validation

`APP_ENV` is required because every runtime should identify the app environment. Future integration values are optional placeholders unless the current app needs them.

Empty strings are treated as missing values. Invalid required values fail fast with `ConfigError`. Error messages list invalid variable names but do not include raw environment values, so secrets are not printed by the config loader.

See the root `.env.example` for documented variables.
