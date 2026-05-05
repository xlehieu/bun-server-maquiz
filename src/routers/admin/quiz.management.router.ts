import Elysia, { t } from 'elysia';
import * as QuizManageController from '../../app/controllers/admin/quiz.management.controller';
import { queryList } from '../../constants';
const quizManageRouter = new Elysia({ prefix: '/quiz-management' });
export const queryAdminQuizzes = t.Composite([
    queryList,
    t.Object({
        keyword: t.Optional(t.String()),
    }),
]);
quizManageRouter.get('/', QuizManageController.getQuizList, {
    query: queryAdminQuizzes,
});
quizManageRouter.get('/:id', QuizManageController.getQuizDetail);
quizManageRouter.patch('/disabledQuiz/:id', QuizManageController.setDisabledQuiz);

export default quizManageRouter;
