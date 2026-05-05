import Elysia, { t } from 'elysia';
import * as ClassroomManageController from '../../app/controllers/admin/classroom.management.controller';
import { queryList } from '../../constants';
export const queryAdminClassroom = t.Composite([
    queryList,
    t.Object({
        keyword: t.Optional(t.String()),
    }),
]);
const classManageRouter = new Elysia({ prefix: '/classroom-management' });
classManageRouter.get('/', ClassroomManageController.getAdminClassroomsRequest, {
    query: queryList,
});
classManageRouter.get('/:classId', ClassroomManageController.getAdminClassroomDetail);
classManageRouter.patch('/disabledClassroom/:id', ClassroomManageController.setDisabledClassroomRequest);

export default classManageRouter;
