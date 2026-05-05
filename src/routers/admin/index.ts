import { Router } from 'express';
import userManagement from './user.management.router';
import classManageRouter from './classroom.management.router';
import quizManageRouter from './quiz.management.router';
import * as VerifyAdmin from '../../app/controllers/admin/verifyAdmin.controller';
import { checkIsAdmin } from '../../app/middlewares/auth.middleware';
import Elysia from 'elysia';

const adminRouter = new Elysia({ prefix: '/admin' });
adminRouter.use(userManagement);
adminRouter.use(quizManageRouter);
adminRouter.use(classManageRouter);
adminRouter.get('/verify', VerifyAdmin.verify);

export default adminRouter;
