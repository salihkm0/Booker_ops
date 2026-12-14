import { Controller, Get } from "@nestjs/common";
import type { ApiEnvelope, HealthPayload, ReadinessPayload } from "@booker-ops/contracts";
import { AppError } from "../common/errors/app-error";
import { PrismaService } from "../common/prisma/prisma.service";

@Controller("health")
export class HealthController {
  constructor(private readonly prisma: PrismaService) {}

  @Get()
  health(): ApiEnvelope<HealthPayload> {
    return {
      data: {
        status: "ok",
        service: "api",
        timestamp: new Date().toISOString(),
      },
    };
  }

  @Get("ready")
  async ready(): Promise<ApiEnvelope<ReadinessPayload>> {
    const dbUp = await this.prisma.isHealthy();
    if (!dbUp) {
      throw new AppError("DATABASE_UNAVAILABLE", "PostgreSQL is not reachable.", 503);
    }

    return {
      data: {
        status: "ready",
        service: "api",
        checks: {
          database: "up",
        },
      },
    };
  }
}
