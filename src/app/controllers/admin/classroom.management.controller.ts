import { ControllerParams } from '../../../@types/controller.type';
import { Ok } from '../../../common/http-response';
import { queryAdminClassroom } from '../../../routers/admin/classroom.management.router';
import { IResponse } from '../../interfaces';
import * as ClassroomManageService from '../../services/admin/classroom.management.service';

export const getAdminClassroomsRequest = async ({
    query,
}: ControllerParams<any, any, typeof queryAdminClassroom.static>): Promise<IResponse> => {
    const data = await ClassroomManageService.getAdminClassrooms(query);
    return Ok({ data });
};
export const setDisabledClassroomRequest = async ({ params }: ControllerParams<{ id: string }>): Promise<IResponse> => {
    const data = await ClassroomManageService.setClassroomDisabled(params.id);
    return Ok({ data });
};
export const getAdminClassroomDetail = async ({
    params,
}: ControllerParams<{ classId: string }, any, typeof queryAdminClassroom.static>): Promise<IResponse> => {
    const data = await ClassroomManageService.getAdminClassroomDetail(params.classId);
    return Ok({ data });
};
