import Elysia, { t } from 'elysia';
import { createClassExamRequest, getClassExamRequest } from '../app/controllers/classExam.controller';
import { verifyUser } from '../app/middlewares/auth.middleware';
const classExamRouter = new Elysia({ prefix: '/classExam' });
classExamRouter.onBeforeHandle(verifyUser);
classExamRouter.post('', createClassExamRequest, {
    body: t.Object({
        classId: t.String(),
        quizId: t.String(),
        startTime: t.String(),
        endTime: t.String(),
        duration: t.Number(),
        // maxAttempts: t.Number(),
    }),
});
classExamRouter.get('/:id', getClassExamRequest, {
    params: t.Object({
        id: t.String(),
    }),
});
export default classExamRouter;
