const handleError = ({ code, error, set, headers,url }: any) => {
    console.error(error);
    console.error('url', url);
    const origin = process.env.ALLOW_ORIGIN || 'http://localhost:3000'; // fallback
    set.headers['access-control-allow-origin'] = origin;
    // console.error(set);
    set.headers['access-control-allow-methods'] = 'GET,POST,PUT,DELETE,OPTIONS';
    set.headers['access-control-allow-headers'] = 'Content-Type, Authorization';
    set.headers['access-control-allow-credentials'] = 'true';
    if (typeof error === 'object' && error && 'status' in error) {
        set.status = (error as any).status;
        return {
            success: false,
            message: (error as any).message,
        };
    }

    set.status = 500;
    return {
        set,
        success: false,
        message: 'Internal Server Error',
        code,
    };
};
export default handleError;
