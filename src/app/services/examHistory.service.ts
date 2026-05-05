import { Types } from 'mongoose';
import ExamHistory from '../models/examHistory.model';
import User from '../models/user.model';
import { BadRequest, InternalServer, NotFound, Ok } from '../../common/http-response';

export const saveExamHistory = async ({ userInfo, quizId, score, answerChoices, quizShuflle }: any) => {
    if (!quizId || typeof score != 'number' || !answerChoices || !userInfo?.id) {
        throw BadRequest();
    }
    const findUser = await User.findById(userInfo?.id);
    if (!findUser) throw NotFound('User not found');
    const createQuizHistoryInfo = await ExamHistory.create({
        user: userInfo.id,
        quiz: quizId,
        score: score,
        answerChoices: answerChoices,
        quizShuffle: quizShuflle,
    });
    findUser.examHistory.push(createQuizHistoryInfo.id);
    const saveInfo = findUser.save();
    if (!createQuizHistoryInfo || !saveInfo) throw InternalServer('Không lưu được lịch sử làm bài');
    return Ok({ message: 'Create quiz history success' });
};

export const getExamHistory = async ({ userInfo, skip }: any) => {
    if (!userInfo.id || !Types.ObjectId.isValid(userInfo.id)) {
        throw BadRequest();
    }
    const findUser = await User.findById(userInfo.id);
    if (!findUser) throw NotFound('User not found');
    const myQuizHistory = await ExamHistory.find({ user: userInfo.id })
        .limit(12)
        .skip(Number(skip) || 0);
    console.log(myQuizHistory);
    return Ok({ message: 'successfully fetched', data: myQuizHistory });
};
