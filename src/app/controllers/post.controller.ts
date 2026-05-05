import { Request, Response } from 'express';
import * as PostService from '../services/post.service';
import { IResponse } from '../interfaces';
import { ControllerParams } from '../../@types/controller.type';
export const createPost = async ({ store, body }: ControllerParams): Promise<IResponse> => {
    const post = await PostService.createPost({
        userInfo: store.userInfo,
        classroomId: body.classroomId,
        content: body.content,
        quizzes: body.quizzes,
    });
    return post;
};
export const getPostsByClassroomId = async ({ params }: ControllerParams): Promise<IResponse> => {
    const posts = await PostService.getPostsByClassroomId(params?.id);
    return posts;
};
export const deletePostByPostId = async ({ store, params }: ControllerParams): Promise<IResponse> => {
    const response = await PostService.deletePostByPostId({ userInfo: store.userInfo, id: params.id });
    return response;
};
