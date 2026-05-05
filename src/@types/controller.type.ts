import { UserInfoToken } from './token.type';

export type ControllerParams<TParams = Record<any, any>, TBody = Record<any, any>, TQuery = Record<any, any>> = {
    store: {
        userInfo: UserInfoToken;
    };
    params: TParams;
    body: TBody;
    query: TQuery;
};
