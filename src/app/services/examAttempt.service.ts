import { Types } from 'mongoose';
import ExamAttempts from '../models/examAttempt.model';
import {
    AnswerChoices,
    BodyCreateExamAttempt,
    BodyUpdateScoreAndStatusExamAttempt,
} from '../../@types/examAttempt.type';
import { Forbidden, NotFound } from '../../common/http-response';
import ClassExams from '../models/classExam.model';
import Classrooms from '../models/classroom.model';

export const getListExamAttemptUser = async (userId: string, classId: string) => {
    console.log('userId', userId);
    console.log('classId', classId);
    const examAttempt = await ExamAttempts.find({
        userId: new Types.ObjectId(userId),
        classId: new Types.ObjectId(classId),
    }).lean();
    console.log('examAttempt', examAttempt);
    return examAttempt;
};
export const getExamAttemptDetail = async (userId: string, classExamId: string) => {
    const examAttempt = await ExamAttempts.findOne({
        userId: new Types.ObjectId(userId),
        classExamId: new Types.ObjectId(classExamId),
    }).lean();
    if (!examAttempt) return null;
    return examAttempt;
};
export const createExamAttempt = async (userId: string, body: BodyCreateExamAttempt) => {
    const classExamId = new Types.ObjectId(body.classExamId);
    const hasExam = await getExamAttemptDetail(userId, body.classExamId);
    if (hasExam) {
        throw Forbidden('Bạn đã làm bài thi rồi!!!');
    }
    const classExamDoc = await ClassExams.findById(classExamId)
        .populate({
            path: 'classId',
            select: 'name teacher students',
        })
        .lean();
    if (!classExamDoc) {
        throw NotFound('Không tìm thấy classExam');
    }
    const classroom = classExamDoc.classId as any;
    const userObjectId = userId.toString();

    const isTeacher = classroom.teacher?.toString() === userObjectId;

    const isStudent = classroom.students?.some((studentId: any) => {
        console.log(studentId.toString(), userObjectId);
        return studentId.toString() === userObjectId;
    });
    if (!isStudent && !isTeacher) {
        throw Forbidden('Bạn không thuộc lớp học này');
    }
    const examAttempt = await ExamAttempts.create({
        userId: new Types.ObjectId(userId),
        classExamId,
        classId: new Types.ObjectId(body.classId),
        quizExam: body.quizExam,
        answerChoices: {},
        score: 0,
        status: 'doing',
    });
    return examAttempt;
};
export const saveAnswerChoice = async (examAttemptId: string, answerChoices: AnswerChoices) => {
    const examAttempt = await ExamAttempts.findByIdAndUpdate(
        new Types.ObjectId(examAttemptId),
        {
            answerChoices,
        },
        {
            new: true, // trả về document sau khi update
            runValidators: true, // validate theo schema
        },
    );
    if (!examAttempt) {
        NotFound('Lỗi! Không tìm thấy lượt thi đang làm');
    }
    return examAttempt;
};
export const submitExam = async (examAttemptId: string, body: BodyUpdateScoreAndStatusExamAttempt) => {
    const examAttempt = await ExamAttempts.findByIdAndUpdate(
        new Types.ObjectId(examAttemptId),
        {
            score: body.score,
            status: body.status,
            answerChoices: body.answerChoices,
        },
        {
            new: true, // trả về document sau khi update
            runValidators: true, // validate theo schema
        },
    );
    if (!examAttempt) {
        NotFound('Lỗi! Không tìm thấy bài thi đang làm');
    }
    return examAttempt;
};
export const getAllExamAttemptClassExam = async (userId: string, classroomId: string, classExamId: string) => {
    const classroom = await Classrooms.findById(new Types.ObjectId(classroomId));
    if (!classroom) throw NotFound('Không tìm thấy lớp học');
    if (!classroom.teacher.equals(userId)) throw Forbidden('Bạn không có quyền truy cập dữ liệu này');
    const listClassExam = await ExamAttempts.find({
        classExamId: new Types.ObjectId(classExamId),
    })
        .populate({
            path: 'userId',
            select: 'name email avatar',
        })
        .select('-quizExam')
        .lean();

    const data = listClassExam.map(({ userId, ...rest }) => ({
        ...rest,
        user: userId,
    }));
    return data;
};
