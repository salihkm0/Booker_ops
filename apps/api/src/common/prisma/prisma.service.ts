import { Injectable, Logger, OnModuleDestroy, OnModuleInit } from "@nestjs/common";
import { PrismaClient, checkDatabaseConnectivity } from "@booker-ops/db";

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(PrismaService.name);

  async onModuleInit() {
    if (!process.env.DATABASE_URL) {
      this.logger.warn(
        "DATABASE_URL is not set; skipping eager Prisma connection on startup.",
      );
      return;
    }

    try {
      await this.$connect();
    } catch (error) {
      const reason = error instanceof Error ? error.message : String(error);
      this.logger.warn(
        `Initial PostgreSQL connection failed (${reason}); /health remains up while /health/ready reports database down.`,
      );
    }
  }

  async isHealthy(): Promise<boolean> {
    if (!process.env.DATABASE_URL) return false;
    try {
      await checkDatabaseConnectivity(this);
      return true;
    } catch {
      return false;
    }
  }

  async onModuleDestroy() {
    await this.$disconnect();
  }
}
