import mongoose, { Document, Types, Schema } from 'mongoose';

export interface IClassroom extends Document {
    name: string;
    subject: string;
    students: Types.ObjectId[];
    teacher: Types.ObjectId;
    posts: Types.ObjectId[];
    classExams: Types.ObjectId[];
    classCode: string;
    thumb: string;
    isDisabled: boolean;
    isAdminDisabled: boolean;
}
const classroomSchema = new Schema<IClassroom>(
    {
        classCode: { type: String, required: true },
        name: { type: String, required: true },
        subject: { type: String, required: true },
        teacher: { type: Schema.Types.ObjectId, ref: 'users', required: true },
        students: [{ type: Schema.Types.ObjectId, ref: 'users', default: [] }],
        posts: [{ type: Schema.Types.ObjectId, ref: 'posts', default: [] }],
        classExams: [{ type: Schema.Types.ObjectId, ref: 'classExams', default: [] }],
        thumb: { type: String },
        isDisabled: { type: Boolean, default: false },
        isAdminDisabled: { type: Boolean, default: false },
    },
    { timestamps: true },
);
// classroomSchema.pre('init', async function (next) {
//     let classCode = generateUniqueRandomString(6);
//     console.log(classCode);
//     let classCodeExists = await mongoose.models.classroom.exists({ classCode });
//     while (classCodeExists) {
//         classCode = generateUniqueRandomString(6);
//         classCodeExists = await mongoose.models.classroom.exists({ classCode });
//     }
//     this.thumb = imageClassThumbnailDefault[Math.floor(Math.random() * imageClassThumbnailDefault.length)];
//     this.classCode = classCode;
//     next();
// });
const Classrooms = mongoose.model<IClassroom>('classrooms', classroomSchema);
export default Classrooms;
