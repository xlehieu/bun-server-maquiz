import { Elysia, t } from 'elysia';
import * as AuthController from '../app/controllers/auth.controller';
import { verifyUser } from '../app/middlewares/auth.middleware';
import authValidation from '../validation/auth.validation';
const authRouter = new Elysia({ prefix: '/auth' });
authRouter.post('/sign-in', AuthController.signInUser, {
    body: authValidation.signIn,
});
authRouter.post('/sign-up', AuthController.signUpUser, {
    body: authValidation.signUp,
});
authRouter.post('/forgot-password', AuthController.forgotPassword, {
    body: authValidation.forgotPassword,
});
authRouter.post('/reset-password', AuthController.resetPassword, {
    body: authValidation.resetPassword,
});
authRouter.post('/log-out', AuthController.logoutUser).onBeforeHandle(verifyUser);
export default authRouter;
