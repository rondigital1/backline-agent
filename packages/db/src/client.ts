import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@prisma/client";
import pg from "pg";

const { Pool } = pg;

declare global {
  var __eventsTicketAgentPrismaClient: PrismaClient | undefined;
}

export type AppPrismaClient = PrismaClient;

export const createPrismaClient = (
  databaseUrl = process.env["DATABASE_URL"]
): PrismaClient => {
  if (!databaseUrl) {
    throw new Error("DATABASE_URL is required to create a Prisma client.");
  }

  const pool = new Pool({
    connectionString: databaseUrl
  });
  const adapter = new PrismaPg(pool);

  return new PrismaClient({ adapter });
};

export const getPrismaClient = (): PrismaClient => {
  const existingClient = globalThis.__eventsTicketAgentPrismaClient;

  if (existingClient) {
    return existingClient;
  }

  const client = createPrismaClient();

  if (process.env["NODE_ENV"] !== "production") {
    globalThis.__eventsTicketAgentPrismaClient = client;
  }

  return client;
};

