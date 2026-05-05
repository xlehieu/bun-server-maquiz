import { IResponse } from '../interfaces';
import * as QuizHistory from '../services/examHistory.service';

export const saveQuizHistory = async ({ store, body }: any): Promise<IResponse> => {
    const response = await QuizHistory.saveExamHistory({
        userInfo: store.userInfo,
        quizId: body.quizId,
        score: body.score,
        answerChoices: body.answerChoices,
        quizShuflle: body.quizShuflle,
    });
    return response;
};

export const getMyExamHistory = async ({ store, query }: any): Promise<IResponse> => {
    const response = await QuizHistory.getExamHistory({ userInfo: store.userInfo, skip: query.skip });
    return response;
};
