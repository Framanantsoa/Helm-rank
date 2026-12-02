import { db } from "../prisma/db";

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
    const genders = await db.orm.Gender.all();
    base.database = {
      reachable: true,
      gendersCount: genders.length,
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
