import Elysia, { t } from 'elysia';
import * as FileController from '../app/controllers/file.controller';
import { verifyUser } from '../app/middlewares/auth.middleware';
const fileRouter = new Elysia({ prefix: 'file' }).onBeforeHandle(verifyUser);
fileRouter.post('/exportPdf', FileController.ExportPdf, {
    body: t.Object({
        id: t.String(),
        collection: t.String(),
    }),
});
fileRouter.post('/importData', FileController.ImportDataByXLSX, {
    body: t.Object({
        id: t.String(),
        collection: t.String(),
        file: t.File(),
    }),
});

export default fileRouter;
