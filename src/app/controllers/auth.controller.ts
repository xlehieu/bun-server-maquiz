import { verifyResetToken, updatePassword } from '../services/auth.service';
import * as JWTService from './../services/jwt.service';
import User from '../models/user.model';
import { sendResetPasswordEmail } from '../services/emailSender.service';
import * as AuthService from '../services/auth.service';
import bcrypt from 'bcryptjs';
import { IResponse } from '../interfaces';
import { NotFound, Ok } from '../../common/http-response';
import { ControllerParams } from '../../@types/controller.type';
import authValidation from '../../validation/auth.validation';
export const forgotPassword = async ({ body }: ControllerParams<any, typeof authValidation.forgotPassword>) => {
    const { email } = body;
    const user = await User.findOne({ email });
    if (!user) throw NotFound('Không tìm thấy người dùng');
    const token = JWTService.generalToken({ id: user.id.toString() });
    //gửi link
    await sendResetPasswordEmail(email, token);
    return Ok({ message: 'Đã gửi email đặt lại mật khẩu' });
};
var salt = bcrypt.genSaltSync(10);
export const resetPassword = async ({ body }: ControllerParams<any, typeof authValidation.resetPassword>) => {
    const { token, newPassword } = body;
    const payload = await verifyResetToken(token);
    const hash = bcrypt.hashSync(newPassword, salt);
    await updatePassword(payload.id, hash);
    return Ok({
        message: 'Reset mật khẩu thành công',
    });
};

export const signInUser = async ({ body }: ControllerParams<any, typeof authValidation.signIn.static>) => {
    const checkLogin = await AuthService.loginUser(body);
    return Ok({
        message: 'Đăng nhập thành công',
        data: {
            access_token: checkLogin.access_token,
            email: checkLogin.email,
        },
    });
};
export const signUpUser = async ({ body }: ControllerParams<any, typeof authValidation.signUp>) => {
    await AuthService.signUpUser(body);
    return Ok({
        message: 'Đăng ký thành công',
    });
};
//Chuyển lại qua jwt rồi
export const logoutUser = async ({ cookie: { access_token, user_email } }: any): Promise<IResponse> => {
    access_token.remove(); // Xóa session
    user_email.remove();
    console.warn('User đăng xuất');
    return Ok({ message: 'Đăng xuất thành công' });
};
