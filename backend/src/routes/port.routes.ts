import { Router } from 'express';
import { PortController } from '../controllers/port.controller';

const portRouter = Router();
const portController = new PortController();

portRouter.get('/', portController.index);
portRouter.get('/:id', portController.show);

export { portRouter };
