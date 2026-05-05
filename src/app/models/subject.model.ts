import mongoose, { Document, Schema, Types } from 'mongoose';
import MongooseDelete, { SoftDeleteModel } from 'mongoose-delete';
import slugify from 'slugify';

export interface ISubject extends Document {
    TenMuc: string;
    MaMuc: string;
    deleted: boolean;
}

const subjectSchema = new Schema<ISubject>(
    {
        TenMuc: { type: String },
        MaMuc: { type: String, required: true },
        deleted: { type: Boolean, default: false },
    },
    { timestamps: true },
);

const Subjects = mongoose.model<ISubject, SoftDeleteModel<ISubject>>('subjects', subjectSchema);
export default Subjects;
