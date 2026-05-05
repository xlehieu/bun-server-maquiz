import jwt, { JsonWebTokenError, NotBeforeError, TokenExpiredError } from 'jsonwebtoken';
type JWTVerifyError = JsonWebTokenError | TokenExpiredError | NotBeforeError | null;

//dùng để check admin
export const checkIsAdmin = ({ headers, store }: any): any => {
    if (!headers.authorization) {
        throw { status: 401, message: 'Bạn cần đăng nhập' };
    }
    let token: any = headers.authorization; //ở index.ts đã dùng app.use(cookieParser) nên ở d
    //if (!req.session.access_token) return res.status(401).json(); //.json({ status: 'ERR', message: 'Bạn cần đăng nhập' });
    token = token?.split(' ')[1];
    // token = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6IjY3YmU5MDQwZGM1YTkyMzk1MWJlMzJmOSIsImlzQWRtaW4iOnRydWUsImlzQWN0aXZlIjp0cnVlLCJpYXQiOjE3NjA0MTAyNTMsImV4cCI6MTc2MDQ5NjY1M30.sJmNG58dHIFtZaz7xzA2-RVxwbmfSTyI4Rplkk2f5Zs"
    if (!token) {
        throw { status: 401, message: 'Bạn cần đăng nhập' };
    }
    //hàm verify này nhận dối số thứ 2 là khóa để giải mã
    // ở hàm general token bên jwtservice cũng là khóa process.env.access_token nên nó giải mã được
    if (!process.env.ACCESS_TOKEN)
        throw {
            status: 500,
            message: 'Lỗi hệ thống',
        };
    jwt.verify(token, process.env.ACCESS_TOKEN, function (err: any, user: any) {
        if (err) {
            throw { status: 500, message: 'error', data: err };
        }
        const currentTime = Math.floor(Date.now() / 1000); // Lấy thời gian hiện tại tính theo giây
        if (user.exp && user.exp < currentTime) {
            throw {
                status: 401,
                message: 'Token expired',
            };
        }
        if (user && 'id' in user) {
            if (!user?.id) {
                throw {
                    status: 401,
                    message: 'Invalid token',
                };
            }
        }
        if (!user.isAdmin) {
            throw {
                status: 403,
                message: 'Invalid token',
            };
        }
        store.userInfo = user;
    });
};
//dùng để check người dùng
export const verifyUser = ({ headers, store }: any): any => {
    // console.log("headers verify",headers)
    if (!headers.authorization) {
        throw {
            status: 401,
            message: 'You need to login',
        };
    }
    let token: any = headers.authorization; //ở index.ts đã dùng app.use(cookieParser) nên ở d
    //if (!req.session.access_token) return res.status(401).json(); //.json({ status: 'ERR', message: 'Bạn cần đăng nhập' });
    if (!token)
        throw {
            status: 401,
            message: 'Invalid token',
        };
    // .json({ status: 'ERR', message: 'Bạn cần đăng nhập' });
    token = token?.split?.(' ')?.[1]?.trim?.();
    // token= "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6IjY3YmU5MDQwZGM1YTkyMzk1MWJlMzJmOSIsImlzQWRtaW4iOnRydWUsImlzQWN0aXZlIjp0cnVlLCJpYXQiOjE3NjA0MTAyNTMsImV4cCI6MTc2MDQ5NjY1M30.sJmNG58dHIFtZaz7xzA2-RVxwbmfSTyI4Rplkk2f5Zs"
    //hàm verify này nhận dối số thứ 2 là khóa để giải mã
    // ở hàm general token bên jwtservice cũng là khóa process.env.access_token nên nó giải mã được
    if (!process.env.ACCESS_TOKEN)
        throw {
            status: 500,
            message: 'Internal server error',
        };
    jwt.verify(token, process.env.ACCESS_TOKEN, function (err: JWTVerifyError, user: any) {
        if (err) {
            if (err instanceof TokenExpiredError) {
                throw {
                    status: 401,
                    message: 'Token hết hạn',
                    data: err,
                };
            } else if (err instanceof JsonWebTokenError) {
                throw {
                    status: 401,
                    message: 'Token không hợp lệ',
                    data: err,
                };
            } else if ((err as any) instanceof NotBeforeError) {
                throw {
                    status: 401,
                    message: 'Token chưa được phép dùng',
                    data: err,
                };
            }
            return;
        }
        const currentTime = Math.floor(Date.now() / 1000); // Lấy thời gian hiện tại tính theo giây
        if (user?.exp && user?.exp < currentTime) {
            throw {
                status: 401,
                message: 'Invalid token',
                data: err,
            };
        }
        if (user && 'id' in user) {
            if (!user?.id) {
                throw {
                    status: 401,
                    message: 'Invalid token',
                };
            }
        }
        if (user?.isActive === false)
            throw {
                status: 403,
                message: 'Invalid token',
            };
        store.userInfo = user;
    });
};
export const checkToken = ({ headers, store }: any): any => {
    let token: any = headers.authorization;
    token = token?.split(' ')[1];
    if (!process.env.ACCESS_TOKEN) {
        throw {
            status: 500,
            message: 'Internal server error',
        };
    }
    jwt.verify(token, process.env.ACCESS_TOKEN, function (err: any, user: any) {
        store.userInfo = user;
    });
};
