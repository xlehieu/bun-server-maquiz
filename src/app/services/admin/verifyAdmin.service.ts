import { Request } from 'express';
import User from '../../models/user.model';

export const verify = async (id: String) => {
    if (!id)
        throw {
            status: 400,
            message: 'Id is required',
        };
    const user = await User.findById(id);
    if (!user) {
        throw {
            status: 404,
            message: 'User not found',
        };
    }
    return {
        success: true,
        message: 'Successfully fetch',
        data: user.isAdmin,
    };
};
