import { db } from '../prisma/db.js';
import { AppError } from '../utils/api-response.js';
import { CreateStageInput, UpdateStageInput } from '../types/stage';

interface MissingPort {
    role: 'starting' | 'finishing';
    portId: number;
}

export class StageService 
{
    private throwIfPortsMissing(missingPorts: MissingPort[]): void {
        if(missingPorts.length === 0) {
            return;
        }

        const details = missingPorts
         .map((item) => `${item.role} port ${item.portId}`)
         .join(' and ');

        throw new AppError(`Missing ${details}`, 404, { missingPorts });
    }

    public async listStages() {
        return db.orm.Stage
         .where((stage) => stage.deletedAt.isNull()).all();
    }


    public async getStageById(id: number) {
        const rows = await db.orm.Stage
         .where({ id, deletedAt: null }).all();

        const stage = rows[0];
        if(!stage) {
            throw new AppError(`Stage with id ${id} not found`, 404);
        }

        const [startingPortRows, finishingPortRows] = await Promise.all([
            db.orm.Port.where({ id: stage.startingPortId }).all(),
            db.orm.Port.where({ id: stage.finishingPortId }).all(),
        ]);

        return {
            ...stage,
            startingPort: startingPortRows[0] ?? null,
            finishingPort: finishingPortRows[0] ?? null,
        };
    }


    public async createStage(input: CreateStageInput) {
        const missingPorts: MissingPort[] = [];

        const [existingRows, startPortRows, endPortRows] = await Promise.all([
            db.orm.Stage
             .where((s) => s.scheduledAt.eq(input.scheduledAt.scheduledAt))
             .where((s) => s.deletedAt.isNull())
             .all(),
            db.orm.Port.where((p) => p.id.eq(input.startingPortId)).all(),
            db.orm.Port.where((p) => p.id.eq(input.finishingPortId)).all(),
        ]);

        if(existingRows.length > 0) {
            throw new AppError('A stage is already scheduled at this date and time', 409);
        }

        if(startPortRows.length === 0) {
            missingPorts.push({ role: 'starting', portId: input.startingPortId });
        }
        if(endPortRows.length === 0) {
            missingPorts.push({ role: 'finishing', portId: input.finishingPortId });
        }

        this.throwIfPortsMissing(missingPorts);

        return db.orm.Stage.create({
            name: input.name,
            scheduledAt: input.scheduledAt.scheduledAt,
            timezoneOffset: input.scheduledAt.timezoneOffset,
            startingPortId: input.startingPortId,
            finishingPortId: input.finishingPortId,
            stageType: input.stageType,
        });
    }

    public async deleteStage(id: number) {
        await this.getStageById(id);

        return db.orm.Stage
         .where((s) => s.id.eq(id))
         .where((s) => s.deletedAt.isNull())
         .update({ deletedAt: new Date() });
    }

    public async updateStage(id: number, input: UpdateStageInput) {
        await this.getStageById(id);

        const missingPorts: MissingPort[] = [];
        const startingPortId = input.startingPortId;
        const finishingPortId = input.finishingPortId;

        const [startPortRows, endPortRows] = await Promise.all([
            startingPortId !== undefined
             ? db.orm.Port.where((p) => p.id.eq(startingPortId)).all()
             : Promise.resolve(null),
            finishingPortId !== undefined
             ? db.orm.Port.where((p) => p.id.eq(finishingPortId)).all()
             : Promise.resolve(null),
        ]);

        if(startingPortId !== undefined && startPortRows?.length === 0) {
            missingPorts.push({ role: 'starting', portId: startingPortId });
        }
        if(finishingPortId !== undefined && endPortRows?.length === 0) {
            missingPorts.push({ role: 'finishing', portId: finishingPortId });
        }

        this.throwIfPortsMissing(missingPorts);

        const patch: Partial<{
         name: string;
         scheduledAt: Date;
         timezoneOffset: string;
         startingPortId: number;
         finishingPortId: number;
         stageType: CreateStageInput['stageType'];
         updatedAt: Date;
        }> = {
            updatedAt: new Date(),
        };

        if(input.name !== undefined) patch.name = input.name;
        if(input.scheduledAt !== undefined) {
            patch.scheduledAt = input.scheduledAt.scheduledAt;
            patch.timezoneOffset = input.scheduledAt.timezoneOffset;
        }
        if(startingPortId !== undefined) patch.startingPortId = startingPortId;
        if(finishingPortId !== undefined) patch.finishingPortId = finishingPortId;
        if(input.stageType !== undefined) patch.stageType = input.stageType;

        return db.orm.Stage
         .where((s) => s.id.eq(id))
         .where((s) => s.deletedAt.isNull())
         .update(patch);
    }
}
