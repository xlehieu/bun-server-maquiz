import { t } from 'elysia';

const signIn = t.Object({
    email: t.String(),
    password: t.String(),
});
const signUp = t.Object({
    email: t.String(),
    password: t.String(),
    confirmPassword: t.String(),
    phone: t.String({ maxLength: 12 }),
});
const forgotPassword = t.Object({
    email: t.String(),
});
const resetPassword = t.Object({
    token: t.String(),
    newPassword: t.String(),
});
const authValidation = {
    signIn,
    signUp,
    forgotPassword,
    resetPassword,
};

export default authValidation;
