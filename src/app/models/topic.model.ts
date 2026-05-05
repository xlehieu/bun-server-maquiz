import mongoose, { Document, Schema, Types } from 'mongoose';
import MongooseDelete, { SoftDeleteModel } from 'mongoose-delete';

export interface ITopic extends Document {
    TenMuc: string;
    MaMuc: string;
    deleted: boolean;
}

const topicSchema = new Schema<ITopic>(
    {
        TenMuc: { type: String },
        MaMuc: { type: String, required: true },
        deleted: { type: Boolean, default: false },
    },
    { timestamps: true },
);
topicSchema.plugin(MongooseDelete, { deletedAt: true, overrideMethods: true });

const Topics = mongoose.model<ITopic, SoftDeleteModel<ITopic>>('topics', topicSchema);
export default Topics;
