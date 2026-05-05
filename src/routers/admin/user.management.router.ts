import * as UserManagementController from '../../app/controllers/admin/user.management.controller';
import Elysia, { t } from 'elysia';
import { queryList } from '../../constants';
export const queryWithSearch = t.Composite([
    queryList,
    t.Object({
        name: t.Optional(t.String()),
    }),
]);
export const bodyCreateAdminAccount = t.Object({
    email: t.String(),
    password: t.String(),
    confirmPassword: t.String(),
});
const userManagement = new Elysia({ prefix: '/user-management' });
userManagement.get('/userList', UserManagementController.getUserListRequest, {
    query: queryWithSearch,
});
userManagement.get('/detail/:id', UserManagementController.getAdminUserDetailRequest);
userManagement.patch('/activeUser/:id', UserManagementController.setActiveUser);
userManagement.post('/', UserManagementController.createAdminAccountRequest);
export default userManagement;
