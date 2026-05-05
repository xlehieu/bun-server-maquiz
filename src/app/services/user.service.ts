import bcrypt from 'bcryptjs';
import { BadRequest, NotFound, Ok, Unauthorized } from '../../common/http-response';
import { constantsCf } from '../../constants';
import { uploadAndGetLink, validateEmail } from '../../utils';
import ExamHistory from '../models/examHistory.model';
import Quiz from '../models/quiz.model';
import User from '../models/user.model';
interface IUserInfo {
    email: string;
    password: string;
}
interface INewUser extends IUserInfo {
    phone: string;
}
var salt = bcrypt.genSaltSync(10);
export const getUserDetail = async ({ userInfo }: any) => {
    const findUser = await User.findById(userInfo?.id).select(
        'name email phone avatar address quizAccessHistory examHistory favoriteQuiz isAdmin isSuperAdmin',
    );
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
    // const examHistory = await ExamHistory.find({ user: userInfo.id }).populate({
    //     path: 'quiz',
    //     select: 'name thumb slug createdAt accessCount examCount',
    // });
    // const validExamHistory = examHistory.filter((exam) => exam.quiz !== null);

    return Ok({
        message: 'Successfully fetched user',
        data: Object.assign(findUser, { countQuizAccessHistory, countFavoriteQuiz }),
    });
};
export const updateUser = async ({ userInfo, ...body }: any) => {
    const { avatar, address, phone, name, email } = body;
    if (!avatar || !address || !phone || !name || !email || !userInfo.id) throw BadRequest('Thiếu dữ liệu');

    if (!validateEmail(email)) {
        throw BadRequest('Email không hợp l ệ');
    }
    const checkIdUser = await User.findById(userInfo.id);
    if (!checkIdUser) {
        throw NotFound('User not found');
    }
    const avatarURL = await uploadAndGetLink(avatar, constantsCf.uploadAvatars);
    if (!avatarURL) {
        throw BadRequest('Lỗi sửa hình ảnh');
    }
    const updateInfo = {
        name,
        address,
        phone,
        avatar: avatarURL ?? checkIdUser?.avatar,
    };
    const userAfterUpdate = await User.findByIdAndUpdate(userInfo.id, updateInfo);
    return Ok({
        message: 'Đổi thông tin thành công',
        data: userAfterUpdate,
    });
};
export const favoriteQuiz = async ({ userInfo, ...body }: any) => {
    // const user = req.userInfo;
    const { quizId } = body;
    if (!userInfo.id || !quizId) throw BadRequest('Missing data');
    const findUser = await User.findById(userInfo.id);
    if (!findUser) throw BadRequest('User not found');
    if (!Array.isArray(findUser.favoriteQuiz)) {
        findUser.favoriteQuiz = [];
    } else {
        if (findUser.favoriteQuiz.includes(quizId)) {
            findUser.favoriteQuiz = findUser.favoriteQuiz.filter((id) => id != quizId);
        } else {
            findUser.favoriteQuiz.push(quizId);
        }
    }
    findUser.save();
    return Ok({ message: 'Successfully added quiz to favorites' });
};
export const getMyFavoriteQuiz = async ({ userInfo, ...query }: any) => {
    const findUser = await User.findById(userInfo.id);
    if (!findUser) throw NotFound('User not found');
    const favoriteQuiz = await Quiz.find({ _id: { $in: findUser.favoriteQuiz } });
    return Ok({ message: 'fetched successfully', data: favoriteQuiz });
};
export const getQuizAccessHistory = async ({ userInfo, ...query }: any) => {
    // const { id } = req.userInfo;
    // const { skip, limit } = req.query;
    const findUser = await User.findById(userInfo.id);
    if (!findUser) throw Unauthorized('Unauthorization');
    const accessQuizHistory = findUser?.quizAccessHistory;
    const quizzes = await Quiz.aggregate([
        {
            $match: {
                _id: {
                    $in: accessQuizHistory,
                },
            },
        },
    ]);
    return Ok({ data: quizzes });
};
export const getExamHistory = async ({ userInfo }: any) => {
    const examHistory = await ExamHistory.find({ user: userInfo.id }).select('-quizShuffle').populate({
        path: 'quiz',
        select: 'name thumb slug accessCount examCount',
    });
    const validExamHistory = examHistory.filter((exam) => exam?.quiz !== null);
    return Ok({
        message: 'Lấy thông tin lịch sử làm bài thành công',
        data: validExamHistory,
    });
};
