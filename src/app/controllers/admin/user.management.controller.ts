import * as UserManagementService from '../../services/admin/user.management.service';
import { IResponse } from '../../interfaces';
import { ControllerParams } from '../../../@types/controller.type';
import { bodyCreateAdminAccount, queryWithSearch } from '../../../routers/admin/user.management.router';
import { Ok } from '../../../common/http-response';
export const getUserListRequest = async ({
    query,
}: ControllerParams<any, any, typeof queryWithSearch.static>): Promise<IResponse> => {
    const data = await UserManagementService.getUserList(query);
    return Ok({
        data,
    });
};

export const setActiveUser = async ({ params, store }: ControllerParams): Promise<IResponse> => {
    const response = await UserManagementService.setActiveUser(store.userInfo.id, params?.id);
    return response;
};
export const getAdminUserDetailRequest = async ({ params }: any): Promise<IResponse> => {
    const response = await UserManagementService.getAdminUserDetail(params?.id);
    return response;
};
export const createAdminAccountRequest = async ({
    body,
    store,
}: ControllerParams<any, typeof bodyCreateAdminAccount.static>) => {
    const data = await UserManagementService.createAdminAccount(store.userInfo.id, body);
    return Ok({ data });
};
