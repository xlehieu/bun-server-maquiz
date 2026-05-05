import { verifyUser } from '../app/middlewares/auth.middleware';
import * as ClassroomController from '../app/controllers/classroom.controller';
import Elysia, { t } from 'elysia';
const classroomRouter = new Elysia({ prefix: '/classrooms' });
classroomRouter.onBeforeHandle(verifyUser);
classroomRouter.post('/create', ClassroomController.createClassroom, {
    body: t.Object({
        name: t.String(),
        subject: t.String(),
    }),
});
classroomRouter.get('/mine', ClassroomController.getUserClassrooms);
classroomRouter.get('/detail/:classCode', ClassroomController.getClassroomDetail);
classroomRouter.patch('/enroll', ClassroomController.enrollInClassroom);
classroomRouter.patch('/info', ClassroomController.updateClassroom);
export default classroomRouter;
