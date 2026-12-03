import { Request, Response } from 'express';
import { ApiController } from './api.controller';
import { CrewService } from '../services/crew.service';

export class CrewController extends ApiController 
{
    private readonly service = new CrewService();

    public index = async (req: Request, res: Response): Promise<void> => {
        const page =
         typeof req.query.page === 'string' && req.query.page.trim() !== ''
            ? Number(req.query.page) : undefined;

        const limit =
         typeof req.query.limit === 'string' && req.query.limit.trim() !== ''
            ? Number(req.query.limit) : undefined;

        const search =
         typeof req.query.search === 'string' ? req.query.search : undefined;

        const crews = await this.service.findPaginated({
            page, limit, search,
        });

        this.ok(res, crews, 'Crews retrieved successfully');
    };
}
