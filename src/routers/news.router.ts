import * as NewsController from '../app/controllers/news.controller';
import { verifyUser, checkIsAdmin } from '../app/middlewares/auth.middleware';
import Elysia, { t } from 'elysia';
const newsRouter = new Elysia({ prefix: 'news' });
newsRouter.get('/', NewsController.getNews);
newsRouter.post('/', NewsController.createNews).onBeforeHandle(verifyUser);
newsRouter.put('/:id', NewsController.updateNews).onBeforeHandle(verifyUser);
newsRouter
    .delete('/:id', NewsController.deleteNews, {
        params: t.Object({
            id: t.String(),
        }),
    })
    .onBeforeHandle(checkIsAdmin);
export default newsRouter;
