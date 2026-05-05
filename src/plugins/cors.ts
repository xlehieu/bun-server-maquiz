import type { Elysia } from 'elysia'

export const corsPlugin = (app: Elysia) => 
    app.on('request', ({ set, request }) => {
        const origin = request.headers.get('origin') || "https://maquiz.vercel.app"|| '*'

        set.headers['access-control-allow-origin'] = process.env.ALLOW_ORIGIN || origin
        set.headers['access-control-allow-methods'] = 'GET,POST,PUT,DELETE,OPTIONS,PATCH'
        set.headers['access-control-allow-headers'] = 'Content-Type, Authorization'
        set.headers['access-control-allow-credentials'] = 'true'
    })
