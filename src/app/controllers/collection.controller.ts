import { ObjectId } from 'mongoose';
import { IResponse } from '../interfaces';
import * as CollectionService from '../services/collection.service';
import { NotFound, Ok } from '../../common/http-response';
export const getCollectionByIdRequest = async ({
    params,
}: {
    params: {
        collection: string;
        id: string;
    };
}): Promise<IResponse> => {
    const response = await CollectionService.getCollectionById({
        collection: params.collection,
        _id: params.id,
    });
    if (response) {
        return Ok({ data: response });
    }
    return NotFound();
};
export const getCollectionRequest = async ({
    params,
}: {
    params: {
        collection: string;
    };
}): Promise<IResponse> => {
    const response = await CollectionService.getCollectionService({
        collection: params.collection,
    });
    if (response) {
        return Ok({ data: response });
    }
    return NotFound();
};
export const createCollectionRequest = async ({
    params,
    body,
}: {
    params: {
        collection: string;
    };
    body: any;
}): Promise<IResponse> => {
    const response = await CollectionService.createCollection({
        collectionName: params.collection,
        document: {
            ...body,
        },
    });
    if (response) {
        return Ok({ data: response });
    }
    return NotFound();
};
export const updateCollectionRequest = async ({
    params,
    body,
}: {
    params: {
        collection: string;
        id: string;
    };
    body: any;
}): Promise<IResponse> => {
    const response = await CollectionService.updateCollection({
        collectionName: params.collection,
        _id: params.id,
        document: {
            ...body,
        },
    });
    if (response) {
        return Ok({ data: response });
    }
    return NotFound();
};
