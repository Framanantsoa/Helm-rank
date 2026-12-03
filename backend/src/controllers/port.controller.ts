import { Request, Response } from 'express';
import { portIdParamSchema, PortService } from "../services/port.service";
import { ApiController } from "./api.controller";

export class PortController extends ApiController
{
    private readonly service = new PortService();

    public index = async (_req: Request, res: Response): Promise<void> => {
        const ports = await this.service.listPorts();

        this.ok(res, ports, 'Ports retrieved successfully');
    };

    public show = async (req: Request, res: Response): Promise<void> => {
        const { id } = portIdParamSchema.parse(req.params);
        const port = await this.service.getPortById(id);
        
        this.ok(res, port, 'Port retrieved successfully');
    };
}
