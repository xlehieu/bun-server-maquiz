import { Request } from 'express';
import User from '../models/user.model';
import * as JWTService from './jwt.service';
import axios from 'axios';

export const GoogleCallback = async (code: string) => {
    // 1. Lấy access token từ Google
    const { data: tokenData } = await axios.post(
        'https://oauth2.googleapis.com/token',
        new URLSearchParams({
            code,
            client_id: process.env.GOOGLE_CLIENT_ID!,
            client_secret: process.env.GOOGLE_CLIENT_SECRET!,
            redirect_uri: process.env.GOOGLE_REDIRECT_URI!,
            grant_type: 'authorization_code',
        }),
        { headers: { 'Content-Type': 'application/x-www-form-urlencoded' } },
    );

    const access_token = tokenData.access_token;

    // 2. Lấy thông tin user từ Google
    const { data: userInfo } = await axios.get('https://www.googleapis.com/oauth2/v1/userinfo?alt=json', {
        headers: { Authorization: `Bearer ${access_token}` },
    });

    // 3. Lấy email
    const email = userInfo.email;
    const name = userInfo.name;
    const avatar = userInfo.picture;

    const user_access_token = await GetUserGoogle({ email, name, avatar });
    return user_access_token;
};

export const GetUserGoogle = async (user: any) => {
    if (!user) throw { status: 401, message: 'User not foud' };
    const email = user.email;
    if (!email) throw { status: 401, message: 'ERROR' };
    const findUser = await User.findOne({ email });
    if (!findUser) {
        const newUser = new User({
            email,
            avatar: user.avatar || '',
            name: user.name,
        });
        const saveInfo = await newUser.save();
        const access_token = JWTService.generalToken({
            id: saveInfo.id,
            isAdmin: saveInfo.isAdmin,
            isActive: saveInfo.isActive,
        });
        if (saveInfo) {
            return { success: true, message: 'OK', data: { access_token } };
        }
        throw { status: 500, message: 'ERROR' };
    }
    const access_token = JWTService.generalToken({
        id: findUser.id,
        isAdmin: findUser.isAdmin,
        isActive: findUser.isActive,
    });
    return access_token;
};
