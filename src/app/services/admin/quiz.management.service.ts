import { ObjectId, Types } from 'mongoose';
import Quiz from '../../models/quiz.model';
import { IGetList } from '../../interfaces';
import { queryAdminQuizzes } from '../../../routers/admin/quiz.management.router';
import { NotFound } from '../../../common/http-response';

export const getQuizList = async ({ skip = 0, limit = 20, keyword }: typeof queryAdminQuizzes.static) => {
    const matchStage: any = {};
    if (keyword) {
        const regex = new RegExp(keyword, 'i');

        matchStage.$or = [{ classCode: regex }, { name: regex }];
    }
    const aggregationPipeline = [];
    if (Object.keys(matchStage).length > 0) aggregationPipeline.push(matchStage);
    aggregationPipeline.push({
        $project: {
            quiz: 0,
        },
    });
    aggregationPipeline.push({
        $lookup: {
            from: 'users', //từ bảng users
            localField: 'user', // nối đến trường ref ở trong quiz
            foreignField: '_id', // khóa ngoại _id
            as: 'userInfo',
            pipeline: [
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
    }); // dùng $lookup sẽ gán vào trong mỗi đối tượng quiz một thằng userInfo nhưng ở dạng mảng
    // thằng $unwind sẽ giúp biến từ mảng thành đối tượng, nếu trong user có 2 đối tượng trở lên thì nó sẽ tạo nhiều bản ghi
    // nghĩa là sẽ tạo 2 bản ghi quiz mỗi bản sẽ có thông tin người dùng khác
    aggregationPipeline.push({
        $unwind: {
            // phải có $ trước tên field để mongo hiểu được
            path: '$userInfo', // trường này để nó biến đổi mà ta đã đặt tên ở phía trên là userInfo ở mỗi bản ghi
            //chắc là unwind sẽ lặp qua từng bản ghi và lấy ra thằng userInfo
        },
    });
    aggregationPipeline.push({
        $facet: {
            metadata: [
                {
                    $count: 'total',
                },
            ],
            data: [
                { $skip: isNaN(Number(skip)) ? 0 : Number(skip) },
                { $limit: isNaN(Number(limit)) ? 20 : Number(limit) },
            ],
        },
    });
    const quizzes: any = await Quiz.aggregate(aggregationPipeline);
    const total = quizzes[0]?.metadata[0]?.total || 0;
    const totalPage = Math.ceil(total / limit);
    const currentPage = Math.floor(skip / limit) + 1;
    return {
        quizzes: quizzes[0].data,
        total,
        totalPage,
        currentPage,
    };
};

export const setDisabledQuiz = async (id: string) => {
    const quiz = await Quiz.findByIdAndUpdate(id, [{ $set: { isAdminDisabled: { $not: '$isAdminDisabled' } } }], {
        new: true,
    });
    if (!quiz) throw NotFound();
    return quiz;
};
export const getAdminQuizDetail = async (id: string) => {
    const quiz = await Quiz.findById(new Types.ObjectId(id)).lean();
    if (!quiz) throw NotFound();
    return quiz;
};
