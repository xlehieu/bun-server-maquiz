import * as userService from '../services/user.service';
import { IResponse } from '../interfaces';

export const getUserDetail = async ({ store }: any): Promise<IResponse> => {
    const response = await userService.getUserDetail({ userInfo: store.userInfo });
    return response;
};
// export const refreshToken = async ({ headers }): Promise<IResponse> => {
//     try {
//         const token = req.cookies?.refresh_token;
//         if (!token) {
//             return res.status(200).json({
//                 status: 'ERROR',
//                 message: 'Token bị lỗi',
//             });
//         }
//         const response = await JWTService.refreshTokenService(token);
//         return res.status(200).json(response);
//     } catch (err) {
//         return res.status(500).json({
//             status: 'ERROR',
//             message: err,
//         });
//     }
// };

export const updateUser = async ({ store, body }: any): Promise<IResponse> => {
    const response = await userService.updateUser({ userInfo: store.userInfo, ...body });
    return response;
};
export const favoriteQuiz = async ({ store, body }: any): Promise<IResponse> => {
    const response = await userService.favoriteQuiz({ userInfo: store.userInfo, ...body });
    return response;
};
export const getMyFavoriteQuiz = async ({ store }: any): Promise<IResponse> => {
    const response = await userService.getMyFavoriteQuiz({ userInfo: store.userInfo });
    return response;
};
export const getQuizzesAccessHistory = async ({ store, query }: any): Promise<IResponse> => {
    const response = await userService.getQuizAccessHistory({ userInfo: store.userInfo, ...query });
    return response;
};
export const getExamHistory = async ({ store }: any): Promise<IResponse> => {
    const response = await userService.getExamHistory({ userInfo: store.userInfo });
    return response;
};
