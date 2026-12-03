import { prisma } from "../../prisma/db";

export interface HealthResult {
  uptime: number;
  timestamp: string;
  database: {
    reachable: boolean;
    gendersCount?: number;
  };
}

export async function getHealthStatus(): Promise<HealthResult> {
  const base: HealthResult = {
    uptime: process.uptime(),
    timestamp: new Date().toISOString(),
    database: {
      reachable: false,
    },
  };

  try {
    const gendersCount = await prisma.gender.count();
    base.database = {
      reachable: true,
      gendersCount: gendersCount,
    };
    return base;
  } 
  catch (err) {
    base.database = {
      reachable: false,
    };
    return base;
  }
}
