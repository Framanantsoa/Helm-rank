import { Router } from 'express';
import { CrewController } from '../controllers/crew.controller';

const crewRouter = Router();
const crewController = new CrewController();

crewRouter.get('/', crewController.index);

export { crewRouter };
