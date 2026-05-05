import jwt from 'jsonwebtoken';
import { validateEmail } from '../../utils';
import User from '../models/user.model';
import * as JWTService from '../services/jwt.service';
import bcrypt from 'bcryptjs';

import { BadRequest, ErrorDuplicate, NotFound, Ok } from '../../common/http-response';
import authValidation from '../../validation/auth.validation';

interface IUserInfo {
    email: string;
    password: string;
}
interface INewUser extends IUserInfo {
    phone: string;
}
export const verifyResetToken = async (token: string): Promise<any> => {
    return jwt.verify(token, process.env.ACCESS_TOKEN as string, function (err: any, userInfo: any) {
        if (err) {
            return {
                status: 500,
                message: 'Lỗi verify',
                err,
            };
        }
        const currentTime = Math.floor(Date.now() / 1000); // Lấy thời gian hiện tại tính theo giây
        if (userInfo.exp && userInfo.exp < currentTime) {
            return {
                status: 401,
                message: 'Token expired',
            };
        }
        if (userInfo && 'id' in userInfo) {
            if (!userInfo?.id) {
                return {
                    status: 400,
                    message: 'Authentication error',
                };
            }
        }
        if (userInfo.isActive === false)
            return {
                status: 403,
                message: 'Tài khoản bạn đã bị chặn',
            };
        return userInfo;
    });
};
export const SALT_BCRYPT = bcrypt.genSaltSync(10);
export const updatePassword = async (userId: string, newPassword: string) => {
    const user = await User.findById(userId);
    if (!user) throw NotFound('User not found');
    user.password = newPassword; // nhớ hash password
    const newUser = await user.save();
    return newUser;
};
export const signUpUser = async ({ email, password, confirmPassword, phone }: any) => {
    // 1. Validate input
    if (!email || !password || !confirmPassword || !phone) {
        throw BadRequest('Thiếu dữ liệu');
    }

    if (!validateEmail(email)) {
        throw BadRequest('Email không đúng định dạng');
    }

    if (password !== confirmPassword) {
        throw BadRequest('Mật khẩu không giống nhau');
    }

    // 2. Check email tồn tại
    const existingUser = await User.findOne({ $or: [{ email }, { phone }] });
    if (existingUser) {
        throw ErrorDuplicate('Email hoặc số điện thoại đã được đăng ký');
    }

    // 3. Tạo user
    const hash = bcrypt.hashSync(password, SALT_BCRYPT);
    await User.create({ email, password: hash, phone });
};
export const loginUser = async ({ email, password }: typeof authValidation.signIn.static) => {
    if (!email || !password) throw BadRequest('Vui lòng điền email và mật khẩu');
    const userCheck = await User.findOne({
        email: email,
    });
    if (!userCheck) {
        throw NotFound('Không tìm thấy người dùng');
    }
    const checkPassword = await bcrypt.compare(password, userCheck!.password);
    if (checkPassword !== true) {
        throw {
            status: 401,
            message: 'Email hoặc mật khẩu không chính xác',
        };
    }
    if (!userCheck.isActive)
        throw {
            message: 'Tài khoản của bạn đã bị chặn',
            status: 403,
        };
    const access_token = JWTService.generalToken({
        id: userCheck!.id,
        isAdmin: userCheck!.isAdmin,
        isActive: userCheck!.isActive,
    });
    return {
        email: userCheck?.email,
        message: 'Đăng nhập thành công',
        access_token: access_token,
    };
};
