import { configPackageName } from "@events-ticket-agent/config";
import { sharedPackageName } from "@events-ticket-agent/shared";

export const webAppName = "@events-ticket-agent/web" as const;

export const webAppPackageDependencies = [
  configPackageName,
  sharedPackageName
] as const;

