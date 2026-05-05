import * as QuizController from '../app/controllers/quiz.controller';
import { verifyUser, checkToken } from '../app/middlewares/auth.middleware';
import Elysia, { t } from 'elysia';
const quizRouter = new Elysia({ prefix: '/quizzes' });
// Authentication required
quizRouter.onBeforeHandle(verifyUser);
quizRouter.get('/mine', QuizController.getListQuiz, {
    query: t.Object({
        limit: t.Optional(t.Number()),
        skip: t.Optional(t.Number()),
    }),
});
quizRouter.post('/create', QuizController.createGeneralInfoQuiz);
quizRouter.get('/detail/:id', QuizController.getQuizDetail, {
    params: t.Object({
        id: t.String(),
    }),
});

quizRouter.put('/createQuestion', QuizController.createQuestion);
quizRouter.put('/updateGeneralInfo/:id', QuizController.updateQuizGeneralInfo);
quizRouter.put('/updateQuestion', QuizController.updateQuizQuestion);
quizRouter.delete('/:id/deleteQuiz', QuizController.deleteQuiz);
quizRouter.get('/forExam/:slug', QuizController.getQuizForExam);
quizRouter.patch('/disabledQuiz/:id', QuizController.setUserDisabledQuiz);
// quizRouter.get('/quiz-ids', migrateQuizIds);

export default quizRouter;
