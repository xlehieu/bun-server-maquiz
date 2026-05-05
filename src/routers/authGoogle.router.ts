import * as AuthGoogleController from '../app/controllers/authGoogle.controller';
import Elysia from 'elysia';

const authGoogleRouter = new Elysia();
authGoogleRouter.onBeforeHandle(()=>{
    console.error("Vao google")
})
// Route login Google
authGoogleRouter.get('/auth/google', (ctx) => {
    console.log("GOOGLE_CLIENT_ID:", process.env.GOOGLE_CLIENT_ID);
    console.log("GOOGLE_REDIRECT_URI:", process.env.GOOGLE_REDIRECT_URI);
    if(! process.env.GOOGLE_REDIRECT_URI) return
    const redirectUri = encodeURIComponent(process.env.GOOGLE_REDIRECT_URI);
    const scope = encodeURIComponent('profile email');
    const googleUrl = `https://accounts.google.com/o/oauth2/v2/auth?client_id=${process.env.GOOGLE_CLIENT_ID}&redirect_uri=${redirectUri}&response_type=code&scope=${scope}`;
    return ctx.redirect(googleUrl);
});

authGoogleRouter.get('/auth/google/callback', async (ctx:any) => {
    const code = ctx.query.code;
    console.log("codecodecodecode",code)
    if (!code) return ctx.json({ message: "No code received" });

    // Gọi service của bạn để đổi code lấy access token
    const access_token = await AuthGoogleController.GoogleCallback(code);

    // Redirect về front-end với token
    console.log("access_tokenaccess_token FE",access_token)
    return ctx.redirect(`${process.env.ALLOW_ORIGIN}/auth/login-success?token=${access_token}`);
});

// // Check login
// authGoogleRouter.get('/auth/me', (req, res) => {
//     if (req.isAuthenticated()) {
//         res.json(req.user);
//     } else {
//         res.status(401).json({ message: 'Not authenticated' });
//     }
// });

// // Logout
// authGoogleRouter.get('/auth/logout', (req, res) => {
//     req.logout((err) => {
//         if (err) return res.status(500).json({ message: 'Logout failed' });
//         res.redirect('http://localhost:3000');
//     });
// });

export default authGoogleRouter;
