import mongoose, { Document, Types, Schema } from 'mongoose';
export type ClassExamStatus = 'draft' | 'open' | 'closed';
export type IClassExam = {
    classId: Types.ObjectId;
    quizId: Types.ObjectId;
    startTime: Date;
    endTime: Date;
    duration: number;
    // maxAttempts: number;
    status: ClassExamStatus;
} & Document;
const classExamSchema = new Schema<IClassExam>(
    {
        classId: { type: Schema.Types.ObjectId, ref: 'classrooms', required: true },
        quizId: { type: Schema.Types.ObjectId, ref: 'quizzes', required: true },
        startTime: { type: Date, required: true },
        endTime: { type: Date, required: true },
        duration: { type: Number, required: true },
        // maxAttempts: { type: Number, required: true },
        status: {
            type: String,
            enum: ['draft', 'open', 'closed'],
            default: 'draft',
        },
    },
    { timestamps: true },
);
const ClassExams = mongoose.model<IClassExam>('classExams', classExamSchema, 'classExams');
export default ClassExams;
