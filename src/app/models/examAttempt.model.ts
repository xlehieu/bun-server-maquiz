import mongoose, { Document, Types, Schema } from 'mongoose';
import { AnswerChoices } from '../../@types/examAttempt.type';
import { t } from 'elysia';
import { IPart, IQuiz } from './quiz.model';

export const ExamAttemptStatusSchema = t.Enum({
    doing: 'doing',
    timeout: 'timeout',
    submitted: 'submitted',
});

export type ExamAttemptStatus = typeof ExamAttemptStatusSchema.static;
export type IExamAttempt = {
    userId: Types.ObjectId;
    classId: Types.ObjectId;
    classExamId: Types.ObjectId;
    quizExam: IPart[];
    answerChoices: any;
    score: number;
    status: ExamAttemptStatus;
} & Document;

const examAttemptSchema = new Schema<IExamAttempt>(
    {
        userId: {
            type: Schema.Types.ObjectId,
            ref: 'users',
            required: true,
        },
        classId: {
            type: Schema.Types.ObjectId,
            ref: 'classrooms',
            required: true,
        },
        classExamId: {
            type: Schema.Types.ObjectId,
            ref: 'classExams',
            required: true,
        },
        quizExam: [{ type: Schema.Types.Mixed, required: true }],
        answerChoices: {
            type: Schema.Types.Mixed,
            required: true,
            default: {},
        },
        score: { type: Number, required: true },
        status: {
            type: String,
            enum: ['doing', 'submitted', 'timeout'],
        },
    },
    { timestamps: true },
);

const ExamAttempts = mongoose.model<IExamAttempt>('examAttempts', examAttemptSchema, 'examAttempts');

export default ExamAttempts;
