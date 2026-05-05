import { verifyUser } from '../app/middlewares/auth.middleware';
import * as CollectionController from '../app/controllers/collection.controller';
import Elysia, { t } from 'elysia';

const collectionRouter = new Elysia({ prefix: 'collection' });
collectionRouter.get('/:collection/:id', CollectionController.getCollectionByIdRequest, {
    params: t.Object({
        collection: t.String(),
        id: t.String(),
    }),
});
collectionRouter.get('/:collection', CollectionController.getCollectionRequest, {
    params: t.Object({
        collection: t.String(),
    }),
});
collectionRouter
    .post('/:collection', CollectionController.createCollectionRequest, {
        params: t.Object({
            collection: t.String(),
        }),
        body: t.Any(),
    })
    .onBeforeHandle(verifyUser);
collectionRouter
    .put('/:collection/:id', CollectionController.updateCollectionRequest, {
        params: t.Object({
            collection: t.String(),
            id: t.String(),
        }),
        body: t.Any(),
    })
    .onBeforeHandle(verifyUser);
export default collectionRouter;
