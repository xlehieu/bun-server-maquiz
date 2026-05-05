import { verifyUser } from '../app/middlewares/auth.middleware';
import * as ExamHistoryController from '../app/controllers/examHistory.controller';
import Elysia from 'elysia';

const examHistoryRouter = new Elysia({ prefix: 'quiz-history' });
examHistoryRouter.onBeforeHandle(verifyUser);
examHistoryRouter.post('/', ExamHistoryController.saveQuizHistory);
// examHistoryRouter.get('/mine', verifyUser, ExamHistoryController.getMyExamHistory);
export default examHistoryRouter;
