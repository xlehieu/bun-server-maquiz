import userRouter from './user.router';
import quizRouter from './quiz.router';
import classroomRouter from './classroom.router';
import postRouter from './post.router';
import newsRouter from './news.router';
import examHistoryRouter from './examHistory.router';
import authGoogleRouter from './authGoogle.router';
import authRouter from './auth.router';
import adminRouter from './admin';
import * as QuizController from '../app/controllers/quiz.controller';
import Elysia from 'elysia';
import fileRouter from './file.router';
import collectionRouter from './collection.router';
import classExamRouter from './classExam.router';
import examAttemptRouter from './examAttempt.router';
import { checkToken } from '../app/middlewares/auth.middleware';
// const routes = function (app: any) {
//     app.use('/api/user', userRouter);
//     app.use('/api/quiz', quizRouter);
//     app.use('/api/classroom', classroomRouter);
//     app.use('/api/post', postRouter);
//     app.use('/api/news', newsRouter);
//     app.use('/api/quiz-history', examHistoryRouter);
//     app.use('/api/admin', checkIsAdmin, adminRouter);
//     app.use('/', authGoogleRouter);
//     console.log('Routes registered successfully!');
// };
const routes = new Elysia({ prefix: '/api' });
routes.use(collectionRouter);
routes.use(examHistoryRouter); //quizzes-history
routes.use(authRouter); //auth
routes.use(quizRouter); //quizzes
routes.use(userRouter); //users
routes.use(classroomRouter); //classrooms
routes.use(postRouter); //posts
routes.use(newsRouter); //news
routes.use(adminRouter); //admin
routes.use(fileRouter); //file
routes.use(authGoogleRouter);
routes.use(classExamRouter);
routes.use(examAttemptRouter);
// No authentication required
routes.get('quizzes/preview/:slug', QuizController.getQuizPreview).onBeforeHandle(checkToken);
routes.get('quizzes/discovery', QuizController.getDiscoveryQuizzes);
export default routes;
