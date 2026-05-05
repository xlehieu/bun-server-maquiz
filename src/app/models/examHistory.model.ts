import mongoose, { Document, Types } from 'mongoose';
import { IPart } from './quiz.model';

const Schema = mongoose.Schema;

// interface IPathsIndex {
//     questionsIndex: [number]
// }
interface IQuizHistory extends Document {
    user: Types.ObjectId;
    quiz: Types.ObjectId;
    score: number;
    answerChoices: any;
    mode: string;
    quizShuffle: any;
    // IPathIndex :IPathsIndex[]
}
const examHistorySchema = new Schema<IQuizHistory>({
    user: { type: Schema.Types.ObjectId, ref: 'users', required: true },
    quiz: { type: Schema.Types.ObjectId, ref: 'quizzes', required: true },
    score: { type: Number, required: true },
    mode: { type: String, default: 'Ôn thi' },
    answerChoices: { type: [Schema.Types.Mixed] }, //phải tạo 1 schema dành cho AnswerPart không thì sẽ lỗi
    quizShuffle: { type: [Schema.Types.Mixed] },
});
const ExamHistory = mongoose.model('examHistories', examHistorySchema);
export default ExamHistory;
