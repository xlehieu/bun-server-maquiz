import { ControllerParams } from '../../@types/controller.type';
import { BodyCreateGeneralInformationQuiz, BodyUpsertQuestionQuiz } from '../../@types/quiz.type';
import { Ok } from '../../common/http-response';
import { IResponse } from '../interfaces';
import * as QuizService from '../services/quiz.service';

export const getListQuiz = async ({ store, query }: any): Promise<IResponse> => {
    const response = await QuizService.getQuizzes({
        userInfo: store.userInfo,
        limit: query.limit,
        skip: query.skip,
    });
    return response;
};
export const getQuizDetail = async ({ params, store }: ControllerParams<{ id: string }>): Promise<IResponse> => {
    const response = await QuizService.getQuizDetail({
        quizId: params.id,
        userId: store.userInfo.id,
    });
    return response;
};
export const createGeneralInfoQuiz = async ({
    store,
    body,
}: {
    store: any;
    body: BodyCreateGeneralInformationQuiz;
}): Promise<IResponse> => {
    //const contentLength = req.headers['content-length'];
    const response = await QuizService.createGeneralInfoQuiz({
        userInfo: store.userInfo,
        body,
    });
    return response;
};
//Lưu câu hỏi trong tạo mới quiz
export const createQuestion = async ({ body }: { body: BodyUpsertQuestionQuiz }): Promise<IResponse> => {
    const response = await QuizService.createQuestion(body);
    return response;
};
//Lưu thông tin chung trong sửa quiz
export const updateQuizGeneralInfo = async ({ store, body, params }: any): Promise<IResponse> => {
    const response = await QuizService.updateQuizGeneralInfo({
        userInfo: store.userInfo,
        body,
        id: params.id,
    });
    return response;
};
//Lưu câu hỏi trong sửa quiz
export const updateQuizQuestion = async ({ body }: { body: BodyUpsertQuestionQuiz }): Promise<IResponse> => {
    const response = await QuizService.updateQuizQuestion(body);
    return response;
};
export const getQuizPreview = async ({ store, params }: any): Promise<IResponse> => {
    const response = await QuizService.getQuizPreview({
        userInfo: store.userInfo,
        slug: params.slug,
    });
    return response;
};
export const getQuizForExam = async ({ params }: any): Promise<IResponse> => {
    const response = await QuizService.getQuizForExam(params.slug);
    return response;
};
export const getDiscoveryQuizzes = async ({ query }: any): Promise<IResponse> => {
    const response = await QuizService.getDiscoveryQuizzes(query);
    return response;
};
export const deleteQuiz = async ({ params }: any): Promise<IResponse> => {
    const response = await QuizService.deleteQuiz(params.id);
    return response;
};
export const setUserDisabledQuiz = async ({ params }: ControllerParams<{ id: string }>): Promise<IResponse> => {
    const data = await QuizService.setUserDisabledQuiz(params.id);
    return Ok({ data });
};
