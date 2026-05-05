import * as ClassroomService from '../services/classroom.service';
import { IResponse } from '../interfaces';
import { ControllerParams } from '../../@types/controller.type';
export const createClassroom = async ({ store, body }: any): Promise<IResponse> => {
    const response = await ClassroomService.createClassroom({
        userInfo: store.userInfo,
        name: body?.name,
        subject: body?.subject,
    });
    return response;
};
export const getUserClassrooms = async ({ store }: any): Promise<IResponse> => {
    const response = await ClassroomService.getUserClassrooms({ userInfo: store?.userInfo });
    return response;
};
export const getClassroomDetail = async ({ store, params }: ControllerParams): Promise<IResponse> => {
    const response = await ClassroomService.getClassroomDetail(store.userInfo.id, params?.classCode);
    return response;
};
export const enrollInClassroom = async ({ store, body }: any): Promise<IResponse> => {
    const response = await ClassroomService.enrollInClassroom({
        userInfo: store?.userInfo,
        classCode: body.classCode,
    });
    return response;
};
export const updateClassroom = async ({ store, body }: any): Promise<IResponse> => {
    const response = await ClassroomService.updateClassroom({
        userInfo: store.userInfo,
        classCode: body.classCode,
        name: body.name,
        subject: body.subject,
        thumb: body.thumb,
    });
    return response;
};
