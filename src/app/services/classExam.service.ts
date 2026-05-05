import { Types } from 'mongoose';
import { BodyCreateClassExam } from '../../@types/classExam.type';
import { Forbidden, NotFound } from '../../common/http-response';
import ClassExams from '../models/classExam.model';
import Classrooms from '../models/classroom.model';
import Quiz from '../models/quiz.model';
import { sendNotificationEmailClassExam } from './emailSender.service';

export const createClassExam = async (userId: string, bodyCreate: BodyCreateClassExam) => {
    const { classId, quizId } = bodyCreate;
    const [classDoc, quizDoc] = await Promise.all([
        Classrooms.findById(classId).select('classExams students classCode name subject teacher').populate({
            path: 'students',
            select: 'email',
        }),
        Quiz.findById(quizId),
    ]);

    if (!classDoc) throw NotFound('Class not found');
    if (!quizDoc) throw NotFound('Quiz not found');
    if (!classDoc.teacher._id.equals(userId)) {
        throw Forbidden('Bạn không phải giáo viên lớp học');
    }
    const classExam = await ClassExams.create({
        ...bodyCreate,
        classId: new Types.ObjectId(bodyCreate.classId),
        quizId: new Types.ObjectId(bodyCreate.quizId),
    });
    const studentEmailList = classDoc.students.map((student: any) => student.email);
    sendNotificationEmailClassExam(studentEmailList, classDoc.classCode, classExam.id, classDoc.name, classDoc.subject);
    classDoc.classExams.push(new Types.ObjectId(String(classExam.id)));
    await classDoc.save();
    return classExam;
};
export const getClassExamDetail = async (classExamId: string) => {
    const classExam = await ClassExams.findById(new Types.ObjectId(classExamId)).populate({
        path: 'quizId',
        select: '-__v',
    });
    if (!classExam) throw NotFound('Không tìm thấy thông tin bài kiểm tra');
    const { quizId, ...rest } = classExam.toObject();

    return {
        ...rest,
        quizDetail: quizId,
    };
};
