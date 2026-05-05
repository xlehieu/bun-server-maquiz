import { ControllerParams } from '../../@types/controller.type';
import {
    AnswerChoices,
    BodyCreateExamAttempt,
    BodyUpdateScoreAndStatusExamAttempt,
} from '../../@types/examAttempt.type';
import { Ok } from '../../common/http-response';
import { ViewQueryExamAttempType } from '../../routers/examAttempt.router';
import {
    createExamAttempt,
    getAllExamAttemptClassExam,
    getExamAttemptDetail,
    saveAnswerChoice,
    submitExam,
} from '../services/examAttempt.service';

export const createExamAttemptRequest = async ({ store, body }: ControllerParams<any, BodyCreateExamAttempt>) => {
    const examAttempt = await createExamAttempt(store.userInfo.id, body);
    return Ok({ data: examAttempt });
};
export const updateAnswerChoicesRequest = async ({
    params,
    body,
}: ControllerParams<{ examAttemptId: string }, { answerChoices: AnswerChoices }>) => {
    const examAttempt = await saveAnswerChoice(params.examAttemptId, body.answerChoices);
    return Ok({ data: examAttempt });
};
export const submitExamRequest = async ({
    params,
    body,
}: ControllerParams<{ examAttemptId: string }, BodyUpdateScoreAndStatusExamAttempt>) => {
    const examAttempt = await submitExam(params.examAttemptId, body);
    return Ok({ data: examAttempt });
};
export const getExamAttemptDetailRequest = async ({ store, params }: ControllerParams<{ classExamId: string }>) => {
    const examAttempDetail = await getExamAttemptDetail(store.userInfo.id, params.classExamId);
    return Ok({ data: examAttempDetail });
};

export const getAllExamAttemptClassExamRequest = async ({
    store,
    query,
}: ControllerParams<any, any, ViewQueryExamAttempType>) => {
    const listExamAttempt = await getAllExamAttemptClassExam(store.userInfo.id, query.classroomId, query.classExamId);
    return Ok({ data: listExamAttempt });
};
