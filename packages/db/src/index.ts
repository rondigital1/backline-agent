export const dbPackageName = "@events-ticket-agent/db" as const;

export {
  createPrismaClient,
  getPrismaClient
} from "./client.js";

export type { AppPrismaClient } from "./client.js";
