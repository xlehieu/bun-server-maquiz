import { ObjectId, Types } from 'mongoose';
import { db } from '../../db/mongodb';
import { Forbidden } from '../../common/http-response';
export const getCollectionService = async ({ collection }: { collection: string }) => {
    return db?.collection(collection).find().toArray();
};
export const getCollectionById = async ({ collection, _id }: { collection: string; _id: string }) => {
    if (collection === 'users') throw Forbidden();
    const data = await db?.collection(collection).findOne({
        _id: new Types.ObjectId(_id),
    });
    return data;
};
export const createCollection = async ({ collectionName, document }: { collectionName: string; document: any }) => {
    if (collectionName === 'users') throw Forbidden();
    const data = await db?.collection(collectionName).insertOne({
        ...document,
    });
    return data;
};
export const updateCollection = async ({
    _id,
    collectionName,
    document,
}: {
    _id: string;
    collectionName: string;
    document: any;
}) => {
    if (collectionName === 'users') throw Forbidden();
    delete document?._id;
    const data = await db?.collection(collectionName).updateOne(
        { _id: new Types.ObjectId(_id) },
        {
            $set: {
                ...document,
            },
        },
    );
    return data;
};

export const deleteCollection = async ({ _id, collectionName }: { _id: string; collectionName: string }) => {
    if (collectionName === 'users') throw Forbidden();
    const data = await db?.collection(collectionName).updateOne(
        { _id: new Types.ObjectId(_id) },
        {
            $set: {
                deleted: true,
            },
        },
    );
    return data;
};
