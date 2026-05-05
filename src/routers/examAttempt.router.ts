import Elysia, { t } from 'elysia';
import { verifyUser } from '../app/middlewares/auth.middleware';
import * as ExamAttemptController from '../app/controllers/examAttempt.controller';
import { ExamAttemptStatusSchema } from '../app/models/examAttempt.model';
const examAttemptRouter = new Elysia({ prefix: '/examAttempt' });
examAttemptRouter.onBeforeHandle(verifyUser);
examAttemptRouter.post('', ExamAttemptController.createExamAttemptRequest, {
    body: t.Object({
        // userId: t.String({
        //     minLength: 1,
        //     error: 'userId không được để trống',
        // }),
        classExamId: t.String({
            minLength: 1,
            error: 'classExamId không được để trống',
        }),
        classId: t.String({
            minLength: 1,
            error: 'classId không được để trống',
        }),
        quizExam: t.Array(t.Any()),
    }),
});
examAttemptRouter.get('/:classExamId', ExamAttemptController.getExamAttemptDetailRequest, {
    params: t.Object({
        classExamId: t.String(),
    }),
});
examAttemptRouter.patch('/answerChoices/:examAttemptId', ExamAttemptController.updateAnswerChoicesRequest, {
    body: t.Object({
        answerChoices: t.Object({}, { additionalProperties: true }),
    }),
});
examAttemptRouter.patch('/submit/:examAttemptId', ExamAttemptController.submitExamRequest, {
    body: t.Object({
        score: t.Number(),
        status: ExamAttemptStatusSchema,
        answerChoices: t.Object({}, { additionalProperties: true }),
    }),
});
export const viewQuery = t.Object({
    classExamId: t.String(),
    classroomId: t.String(),
});
examAttemptRouter.get('/view', ExamAttemptController.getAllExamAttemptClassExamRequest, {
    query: viewQuery,
});
export default examAttemptRouter;
export type ViewQueryExamAttempType = typeof viewQuery.static;
