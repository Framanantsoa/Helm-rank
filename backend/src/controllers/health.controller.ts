import { Request, Response } from 'express';
import { ApiController } from './api.controller.js';
import { AppError } from '../utils/api-response.js';
import { getHealthStatus } from '../services/health.service.js';

export class HealthController extends ApiController 
{
    public check = async (_req: Request, res: Response): Promise<void> => {
        const health = await getHealthStatus();

        if (!health.database.reachable) {
            throw new AppError('Database is unreachable', 503, health.database);
        }

        this.ok(res, health, 'Service is healthy');
    };
}
