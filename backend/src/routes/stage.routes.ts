import { Router } from 'express';
import { StageController } from '../controllers/stage.controller.js';

const stageRouter = Router();
const stageController = new StageController();

stageRouter.get('/', stageController.index);
stageRouter.get('/:id', stageController.show);
stageRouter.post('/', stageController.store);
stageRouter.patch('/:id', stageController.update);
stageRouter.delete('/:id', stageController.destroy);

export { stageRouter };
