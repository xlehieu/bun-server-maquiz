import { BodyCreateClassExam } from '../../@types/classExam.type';
import { ControllerParams } from '../../@types/controller.type';
import { Ok } from '../../common/http-response';
import { createClassExam, getClassExamDetail } from '../services/classExam.service';

export const createClassExamRequest = async ({ store, body }: ControllerParams<any, BodyCreateClassExam>) => {
    const classExamCreated = await createClassExam(store.userInfo.id, body);
    return Ok({ data: classExamCreated });
};
export const getClassExamRequest = async ({
    params,
}: ControllerParams<{
    id: string;
}>) => {
    const classExamDetail = await getClassExamDetail(params.id);
    return Ok({ data: classExamDetail });
};
