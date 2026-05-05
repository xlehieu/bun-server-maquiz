import { ControllerParams } from '../../../@types/controller.type';
import { Ok } from '../../../common/http-response';
import { queryAdminQuizzes } from '../../../routers/admin/quiz.management.router';
import { IResponse } from '../../interfaces';
import * as QuizManageService from '../../services/admin/quiz.management.service';

export const getQuizList = async ({
    query,
}: ControllerParams<any, any, typeof queryAdminQuizzes.static>): Promise<IResponse> => {
    const data = await QuizManageService.getQuizList(query);
    return Ok({ data });
};

export const setDisabledQuiz = async ({ params }: ControllerParams<{ id: string }>): Promise<IResponse> => {
    const data = await QuizManageService.setDisabledQuiz(params.id);
    return Ok({ data });
};
export const getQuizDetail = async ({ params }: any): Promise<IResponse> => {
    const data = await QuizManageService.getAdminQuizDetail(params?.id);
    return Ok({ data });
};
