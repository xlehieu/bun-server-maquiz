import { Request, Response } from 'express';
import * as CheckAdminService from '../../services/admin/verifyAdmin.service';
import { IResponse } from '../../interfaces';
export const verify = async ({ store }: any): Promise<IResponse> => {
    const isAdmin = await CheckAdminService.verify(store?.id);
    return isAdmin;
};
