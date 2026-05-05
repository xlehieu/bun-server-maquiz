import User from '../../models/user.model';
import ExamHistory from '../../models/examHistory.model';
import { BadRequest, ErrorDuplicate, Forbidden, NotFound, Ok } from '../../../common/http-response';
import { bodyCreateAdminAccount, queryWithSearch } from '../../../routers/admin/user.management.router';
import { validateEmail } from '../../../utils';
import bcrypt from 'bcryptjs';
import { SALT_BCRYPT } from '../auth.service';
import { Types } from 'mongoose';
export const getUserList = async ({ limit = 20, skip = 0, name }: typeof queryWithSearch.static) => {
    const matchStage: any = {};
    if (typeof name === 'string') {
        matchStage.name = { $regex: new RegExp(name, 'i') };
    }
    matchStage.isAdmin = false;
    const aggregationPipeline = [];
    if (Object.keys(matchStage).length > 0) {
        aggregationPipeline.push({ $match: matchStage });
    }
    aggregationPipeline.push({
        $facet: {
            metadata: [{ $count: 'total' }],
            data: [
                { $skip: isNaN(Number(skip)) ? 0 : Number(skip) },
                { $limit: isNaN(Number(limit)) ? 20 : Number(limit) },
                {
                    $project: {
                        password: 0, // ❌ bỏ password
                        refreshToken: 0, // nếu có thì bỏ luôn
                        enrolledClassrooms: 0,
                        examHistory: 0,
                        favoriteQuiz: 0,
                        quizAccessHis: 0,
                        quizAccessHistory: 0,
                        quizzes: 0,
                    },
                },
            ],
        },
    });

    const users = await User.aggregate(aggregationPipeline);
    const total = users[0]?.metadata[0]?.total || 0;
    const totalPage = Math.ceil(total / limit);
    const currentPage = Math.floor(skip / limit) + 1;
    // const data = Object.assign(users[0].metadata[0], { users: users[0].data });
    if (!users) {
        throw NotFound('Không tìm thấy danh sách người dùng');
    }
    return {
        total,
        totalPage,
        currentPage,
        limit,
        users: users[0].data,
    };
};
export const setActiveUser = async (idUserUpdate: string, id: string) => {
    if (!id) throw BadRequest('Id is required');
    const user = await User.findById(id);
    const userUpdate = await User.findById(idUserUpdate);
    if (!user) throw NotFound('User not found');
    if (user.isAdmin && !userUpdate?.isSuperAdmin) throw Forbidden();
    user.isActive = !user.isActive;
    await user.save();
    return Ok({ message: 'Successfully update user' });
};
export const getAdminUserDetail = async (id: string) => {
    if (!id) throw BadRequest('Id is required');
    const findUser = await User.findById(id).select(
        'name email phone avatar address quizAccessHistory examHistory favoriteQuiz isActive',
    );
    console.log(findUser);
    if (!findUser) throw NotFound('User not found');
    const countQuizAccessHistory = findUser?.quizAccessHistory?.length;
    const countFavoriteQuiz = findUser?.favoriteQuiz?.length;
    if (Array.isArray(findUser.quizAccessHistory) && Array.isArray(findUser.favoriteQuiz)) {
        if (findUser.quizAccessHistory.length > 12) {
            findUser.quizAccessHistory = findUser.quizAccessHistory.slice(0, 12);
        }
        if (findUser.favoriteQuiz.length > 12) {
            findUser.favoriteQuiz = findUser.favoriteQuiz.slice(0, 12);
        }
        await findUser.populate('quizAccessHistory', 'name thumb slug createdAt accessCount examCount questionCount'); //populate cũng lấy dữ liệu từ database nên cũng là bất đồng bộ
        await findUser.populate('favoriteQuiz', 'name thumb slug createdAt accessCount examCount questionCount');
    }
    const examHistory = await ExamHistory.find({ user: id }).populate({
        path: 'quiz',
        select: 'name thumb slug createdAt accessCount examCount',
    });
    const validExamHistory = examHistory.filter((exam) => exam.quiz !== null);
    if (!findUser) throw NotFound('User not found');
    const data = Object.assign(
        findUser,
        { countQuizAccessHistory, countFavoriteQuiz },
        { examHistory: validExamHistory },
    );
    return Ok({
        message: 'Successfully fetched user',
        data: data,
    });
};
export const createAdminAccount = async (idUserCreate: string, body: typeof bodyCreateAdminAccount.static) => {
    // 1. Validate input
    if (!body.email || !body.password || !body.confirmPassword) {
        throw BadRequest('Thiếu dữ liệu');
    }

    if (!validateEmail(body.email)) {
        throw BadRequest('Email không đúng định dạng');
    }

    if (body.password !== body.confirmPassword) {
        throw BadRequest('Mật khẩu không giống nhau');
    }
    const checkSuperAdmin = await User.findById(new Types.ObjectId(idUserCreate));
    if (!checkSuperAdmin || !checkSuperAdmin.isSuperAdmin) throw Forbidden();
    // 2. Check email tồn tại
    const existingUser = await User.findOne({ $or: [{ email: body.email }] });
    if (existingUser) {
        throw ErrorDuplicate('Email hoặc số điện thoại đã được đăng ký');
    }

    // 3. Tạo user
    const hash = bcrypt.hashSync(body.password, SALT_BCRYPT);
    await User.create({ email: body.email, password: hash, isAdmin: true });
    return true;
};
