import z from 'zod';
import { prisma } from '../../prisma/db';
import { AppError } from '../utils/api-response';


export const portIdParamSchema = z.object({
    id: z.coerce
     .number({ message: 'Port ID must be a valid number' })
     .int({ message: 'Port ID must be an integer' })
     .positive({ message: 'Port ID must be greater than 0' }),
});


export interface PortResult {
    id: number;
    name: string;
    imageUrl: string;
}

export class PortService
{
    public async listPorts(): Promise<PortResult[]> {
        return await prisma.port.findMany({
            select: {
                id: true, name: true, imageUrl: true
            },
            orderBy: {id: 'asc'}
        }) as PortResult[];
    }

    public async getPortById(id: number): Promise<PortResult> {
        const port = await prisma.port.findFirst({
            where: { id: id },
            select: {
                id: true, name: true, imageUrl: true
            }
        }) as PortResult | null;
    
        if(!port) {
            throw new AppError(`Port with id ${id} not found`, 404);
        }
    
        return port;
    }
}
