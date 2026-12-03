import { prisma } from '../../prisma/db';
import { AppError } from '../utils/api-response.js';
import { CreateStageInput, StageResult, UpdateStageInput } from '../types/stage';

interface MissingPort {
  role: 'starting' | 'finishing';
  portId: number;
}

interface StageViewRow {
  stage_id: number;
  stage_name: string;
  scheduled_at: Date;
  timezone_offset: string;
  stage_type: string;
  created_at: Date;
  updated_at: Date;
  deleted_at: Date | null;
  starting_port: string;
  finishing_port: string;
  distance_nm: number | string | { toNumber?: () => number };
}

function toNumberDistance(raw: StageViewRow['distance_nm']): number {
  if (typeof raw === 'number') return raw;
  if (typeof raw === 'string') return Number(raw);
  if (raw && typeof raw.toNumber === 'function') {
    return Number(raw.toNumber());
  }
  return Number(raw ?? 0);
}

export class StageService 
{
  private throwIfPortsMissing(missingPorts: MissingPort[]): void {
    if (missingPorts.length === 0) {
      return;
    }

    const details = missingPorts
      .map((item) => `${item.role} port ${item.portId}`)
      .join(' and ');

    throw new AppError(`Missing ${details}`, 404, { missingPorts });
  }

  private toStageResult(row: StageViewRow): StageResult {
    return {
      id: row.stage_id,
      name: row.stage_name,
      scheduledAt: row.scheduled_at,
      timezoneOffset: row.timezone_offset,
      starting: row.starting_port,
      finishing: row.finishing_port,
      type: row.stage_type.toUpperCase(),
      distance: toNumberDistance(row.distance_nm),

      createdAt: row.created_at,
      updatedAt: row.updated_at
    };
  }

  public async listStages(): Promise<StageResult[]> {
    const rows = await prisma.$queryRaw<StageViewRow[]>`
      SELECT * FROM v_stages WHERE deleted_at IS NULL
      ORDER BY scheduled_at ASC
    `;

    return rows.map((row: StageViewRow) => this.toStageResult(row));
  }

  public async getStageById(id: number): Promise<StageResult> {
    const rows = await prisma.$queryRaw<StageViewRow[]>`
      SELECT * FROM v_stages WHERE stage_id = ${id}
      AND deleted_at IS NULL LIMIT 1
    `;

    if (!rows[0]) {
      throw new AppError(`Stage with id ${id} not found`, 404);
    }

    return this.toStageResult(rows[0]);
  }

  public async createStage(input: CreateStageInput): Promise<StageResult> {
    const missingPorts: MissingPort[] = [];

    const [existingRows, startPortRows, endPortRows] = await Promise.all([
      prisma.stage.findMany({
        where: {
          scheduledAt: input.scheduledAt.scheduledAt,
          deletedAt: null,
        },
      }),
      prisma.port.findMany({
        where: { id: input.startingPortId },
      }),
      prisma.port.findMany({
        where: { id: input.finishingPortId },
      }),
    ]);

    if (existingRows.length > 0) {
      throw new AppError('A stage is already scheduled at this date and time', 409);
    }

    if (startPortRows.length === 0) {
      missingPorts.push({ role: 'starting', portId: input.startingPortId });
    }
    if (endPortRows.length === 0) {
      missingPorts.push({ role: 'finishing', portId: input.finishingPortId });
    }

    this.throwIfPortsMissing(missingPorts);

    const created = await prisma.stage.create({
      data: {
        name: input.name,
        scheduledAt: input.scheduledAt.scheduledAt,
        timezoneOffset: input.scheduledAt.timezoneOffset,
        startingPortId: input.startingPortId,
        finishingPortId: input.finishingPortId,
        stageType: input.stageType,
      },
    });

    return this.getStageById(created.id);
  }

  public async deleteStage(id: number) {
    await this.getStageById(id);

    return prisma.stage.updateMany({
      where: {
        id,
        deletedAt: null,
      },
      data: {
        deletedAt: new Date(),
      },
    });
  }

  public async updateStage(id: number, input: UpdateStageInput): Promise<StageResult> {
    await this.getStageById(id);

    const missingPorts: MissingPort[] = [];
    const startingPortId = input.startingPortId;
    const finishingPortId = input.finishingPortId;

    const [startPortRows, endPortRows] = await Promise.all([
      startingPortId !== undefined
        ? prisma.port.findMany({ where: { id: startingPortId } })
        : Promise.resolve(null),
      finishingPortId !== undefined
        ? prisma.port.findMany({ where: { id: finishingPortId } })
        : Promise.resolve(null),
    ]);

    if (startingPortId !== undefined && startPortRows?.length === 0) {
      missingPorts.push({ role: 'starting', portId: startingPortId });
    }
    if (finishingPortId !== undefined && endPortRows?.length === 0) {
      missingPorts.push({ role: 'finishing', portId: finishingPortId });
    }

    this.throwIfPortsMissing(missingPorts);

    const data: Record<string, unknown> = {
      updatedAt: new Date(),
    };

    if (input.name !== undefined) data.name = input.name;
    if (input.scheduledAt !== undefined) {
      data.scheduledAt = input.scheduledAt.scheduledAt;
      data.timezoneOffset = input.scheduledAt.timezoneOffset;
    }
    if (startingPortId !== undefined) data.startingPortId = startingPortId;
    if (finishingPortId !== undefined) data.finishingPortId = finishingPortId;
    if (input.stageType !== undefined) data.stageType = input.stageType;

    await prisma.stage.updateMany({
      where: {
        id,
        deletedAt: null,
      },
      data,
    });

    return this.getStageById(id);
  }
}
