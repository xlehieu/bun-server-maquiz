import { Ok } from '../../common/http-response';
import { IResponse } from '../interfaces';
import * as AuthGoogleService from '../services/authGoogle.service';
export const GoogleCallback = async (context: any): Promise<any> => {
    const access_token = await AuthGoogleService.GoogleCallback(context);
    return access_token;
};
