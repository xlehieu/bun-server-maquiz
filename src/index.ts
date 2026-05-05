import { Elysia } from 'elysia';
import { cookie } from '@elysiajs/cookie';
import { cors } from '@elysiajs/cors';
import { swagger } from '@elysiajs/swagger';
import handleError from './exception';
import { connectDB } from './db/mongodb';
import routes from './routers';
// import { corsPlugin } from './plugins/cors';
// import { userRoutes } from "./routers/user.route"; // ví dụ bạn tách rou
await connectDB();
const app = new Elysia()
    .onAfterHandle((context) => {
        const origin = context?.headers?.origin || '*';
        console.error(origin, new Date().toLocaleString());
        context.set.headers['access-control-allow-origin'] = origin;
        context.set.headers['access-control-allow-methods'] = 'GET,POST,PUT,DELETE,OPTIONS,PATCH';
        context.set.headers['access-control-allow-headers'] = 'Content-Type, Authorization';
        context.set.headers['access-control-allow-credentials'] = 'true';
    })
    .onError(handleError)
    .use(
        cors({
            origin: 'http://localhost:3000/',
            credentials: true,
            methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS', 'PATCH'],
        }),
    )
    //     const fetchURL = `https://translate.google.com/?hl=vi&sl=en&tl=vi&text=${text}&op=translate`;
    //     fetch(fetchURL, {
    //         method: 'GET',
    //         headers: {
    //             'Content-Type': 'application/x-www-form-urlencoded',
    //             'User-Agent':
    //                 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/116.0.0.0 Safari/537.36',
    //             Accept: '*/*',
    //             'Cache-Control': 'no-cache',
    //             Host: 'translate.google.com',
    //             'Accept-Encoding': 'gzip, deflate, br',
    //             Connection: 'keep-alive',
    //             'Content-Length': '58',
    //         },
    //     }).then((response) => {
    //         console.log('response', response);
    //         return response.text();
    //     });
    // })
    .use(swagger())
    .use(cookie())
    .use(routes)
    .listen(process.env.PORT || 8080);

console.log(`🚀 Server running at http://localhost:${app.server?.port}`);
