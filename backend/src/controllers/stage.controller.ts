import { Request, Response } from 'express';
import { ApiController } from './api.controller';
import { StageService } from '../services/stage.service';
import {
  createStageSchema, stageIdParamSchema, updateStageSchema,
} from '../types/stage';

export class StageController extends ApiController 
{
    private readonly stageService = new StageService();

    public index = async (_req: Request, res: Response): Promise<void> => {
        const stages = await this.stageService.listStages();

        this.ok(res, stages, 'Stages retrieved successfully');
    };


    public show = async (req: Request, res: Response): Promise<void> => {
        const { id } = stageIdParamSchema.parse(req.params);
        const stage = await this.stageService.getStageById(id);
        
        this.ok(res, stage, 'Stage retrieved successfully');
    };


    public store = async (req: Request, res: Response): Promise<void> => {
        const payload = createStageSchema.parse(req.body);
        const stage = await this.stageService.createStage(payload);

        this.created(res, stage, 'Stage created successfully');
    };


    public update = async (req: Request, res: Response): Promise<void> => {
        const { id } = stageIdParamSchema.parse(req.params);
        const payload = updateStageSchema.parse(req.body);
        const stage = await this.stageService.updateStage(id, payload);

        this.ok(res, stage, 'Stage updated successfully');
    };


    public destroy = async (req: Request, res: Response): Promise<void> => {
        const { id } = stageIdParamSchema.parse(req.params);
        const deleted = await this.stageService.deleteStage(id);

        this.ok(res, deleted, 'Stage deleted successfully');
    };
}
