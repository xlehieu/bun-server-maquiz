import { Types } from 'mongoose';
import { queryAdminClassroom } from '../../../routers/admin/classroom.management.router';
import Classrooms from '../../models/classroom.model';
import { NotFound } from '../../../common/http-response';
import Post from '../../models/post.model';
import ClassExams from '../../models/classExam.model';
import dayjs from 'dayjs';

export const getAdminClassrooms = async ({ skip = 0, limit = 20, keyword }: typeof queryAdminClassroom.static) => {
    const matchStage: any = {};
    if (keyword) {
        const regex = new RegExp(keyword, 'i');

        matchStage.$or = [{ classCode: regex }, { name: regex }];
    }
    const aggregationPipeline = [];
    if (Object.keys(matchStage).length > 0) aggregationPipeline.push(matchStage);
    aggregationPipeline.push({
        $lookup: {
            from: 'users', //từ bảng users
            localField: 'teacher', // nối đến trường ref ở trong quiz
            foreignField: '_id', // khóa ngoại _id
            as: 'teacherInfo',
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
    });
    aggregationPipeline.push({
        $unwind: {
            path: '$teacherInfo',
            preserveNullAndEmptyArrays: true,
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
    const classrooms = await Classrooms.aggregate(aggregationPipeline);

    const total = classrooms[0]?.metadata[0]?.total || 0;
    const totalPage = Math.ceil(total / limit);
    const currentPage = Math.floor(skip / limit) + 1;
    return {
        total,
        totalPage,
        currentPage,
        limit,
        classrooms: classrooms[0].data,
    };
};

export const setClassroomDisabled = async (id: string) => {
    const classroom = await Classrooms.findByIdAndUpdate(
        id,
        [{ $set: { isAdminDisabled: { $not: '$isAdminDisabled' } } }],
        {
            new: true,
        },
    );
    if (!classroom) throw NotFound();
    return classroom;
};
export const getAdminClassroomDetail = async (classId: string) => {
    const classObjectId = new Types.ObjectId(classId);
    const classroomDetail = await Classrooms.findById(classObjectId)
        .select('classCode name posts students subject teacher thumb classExams')
        .populate('teacher', '_id name avatar')
        .populate('students', '_id name avatar email')
        .lean();

    const posts = await Post.find({ classroomId: classObjectId })
        .select('createdBy content createdAt quizzes')
        .populate('quizzes', 'name subject slug thumb')
        .populate('createdBy', 'avatar name email')
        .lean();
    const classExams = await ClassExams.find({ classId: classObjectId })
        .populate({
            path: 'quizId',
            select: '-__v -quiz',
        })
        .select('-__v -quiz')
        .lean();

    const data = {
        ...classroomDetail,
        posts: posts.map((post) => {
            return {
                ...post,
                type: 'post',
            };
        }),
        classExams: classExams.map((exam) => {
            const isExpired = dayjs().isAfter(dayjs(exam.endTime));
            const isOpen = dayjs().isAfter(dayjs(exam.startTime)) && !isExpired;
            const { quizId, ...rest } = exam;
            return {
                ...rest,
                type: 'classExam',
                status: isExpired ? 'closed' : isOpen ? 'open' : exam.status,
                quizInfo: quizId,
                isExpired,
                isOpen,
            };
        }), // giống thằng post nhưng sẽ dùng vào logic khác và chỉ có 1 bài thi
    };
    return data;
};
