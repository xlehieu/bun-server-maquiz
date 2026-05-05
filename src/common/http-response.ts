import { IResponse } from '../app/interfaces';
export const BadRequest = (message: string = 'Missing data') => {
    return {
        status: 400,
        message,
        success: false,
    };
};
export const Unauthorized = (message: string = 'Unauthorized') => {
    return {
        status: 401,
        message,
        success: false,
    };
};

export const NotFound = (message: string = 'Not found') => {
    return {
        status: 404,
        message,
        success: false,
    };
};
export const ErrorDuplicate = (message: string = 'Dữ liệu đã tồn tại') => {
    return {
        status: 409,
        message,
        success: false,
    };
};
export const InternalServer = (message: string = 'Internal server') => {
    return {
        status: 500,
        message,
        success: false,
    };
};
export const Forbidden = (message: string = 'You do not have permission to perform this action.') => {
    return {
        status: 403,
        message,
        success: false,
    };
};
export const Ok = ({ message = 'Successfully fetched', data }: { message?: string; data?: any } = {}): IResponse => {
    return {
        success: true,
        message,
        data: data || null,
    };
};
