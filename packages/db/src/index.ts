import { PrismaClient } from "@prisma/client";

if (typeof globalThis !== "undefined" && "document" in globalThis) {
  throw new Error("@booker-ops/db is server-only and cannot run in browser bundles.");
}

export { PrismaClient, Prisma, Role, ProjectStatus } from "@prisma/client";
export type {
  AuditLog,
  Invitation,
  Membership,
  Project,
  Session,
  Tenant,
  User,
} from "@prisma/client";

/** Create a server-side Prisma client instance. */
export function createPrismaClient(): PrismaClient {
  return new PrismaClient();
}

/** Run a lightweight query to confirm PostgreSQL connectivity. */
export async function checkDatabaseConnectivity(client: PrismaClient): Promise<void> {
  await client.$queryRawUnsafe("SELECT 1");
}
