import { configPackageName } from "@events-ticket-agent/config";
import { observabilityPackageName } from "@events-ticket-agent/observability";

export const workerAppName = "@events-ticket-agent/worker" as const;

export const workerAppPackageDependencies = [
  configPackageName,
  observabilityPackageName
] as const;

