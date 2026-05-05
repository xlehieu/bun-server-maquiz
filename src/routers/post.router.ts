import { verifyUser } from '../app/middlewares/auth.middleware';
import * as PostController from '../app/controllers/post.controller';
import Elysia from 'elysia';
const postRouter = new Elysia({ prefix: 'posts' }).onBeforeHandle(verifyUser);
postRouter.post('/', PostController.createPost);
postRouter.get('/:id/detail', PostController.getPostsByClassroomId);
postRouter.delete('/:id', PostController.deletePostByPostId);
export default postRouter;
