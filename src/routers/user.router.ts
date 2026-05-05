import Elysia from 'elysia';
import * as UserController from '../app/controllers/user.controller';
import { verifyUser } from '../app/middlewares/auth.middleware';
const router = new Elysia({ prefix: '/users' }).onBeforeHandle(verifyUser);
// const upload = multer({ imageDB: multer.memoryStorage() }); // lưu ảnh tạm thời vào bộ nhớ tạm thời, sau khi up ảnh xong thì xóa (delete req.file)
router.get('/quizz-access-history', UserController.getQuizzesAccessHistory);
router.patch('/update', UserController.updateUser);
// router.post('/refresh-token', UserController.refreshToken);
router.get('/detail', UserController.getUserDetail);
router.patch('/favorite-quiz', UserController.favoriteQuiz);
router.get('/favorite-quiz', UserController.getMyFavoriteQuiz);
router.get('/exam-history', UserController.getExamHistory);
export default router;
