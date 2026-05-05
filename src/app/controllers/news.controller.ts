import { Request, Response } from 'express';
import * as NewsService from '../services/news.service';
import { IResponse } from '../interfaces';
export const createNews = async ({ store, body }: any): Promise<IResponse> => {
    const response = await NewsService.createNews({
        userInfo: store.userInfo,
        title: body.title,
        content: body.content,
    });
    return response;
};
export const getNews = async (): Promise<IResponse> => {
    const news = await NewsService.getNews();
    return news;
};
export const updateNews = async ({ store, body, params }: any): Promise<IResponse> => {
    const news = await NewsService.updateNews({
        userInfo: store.userInfo,
        idNews: params.id,
        title: body.title,
        content: body.content,
    });
    return news;
};
export const deleteNews = async ({ params }: any): Promise<any> => {
    const response = await NewsService.deleteNews(params.id);
    return response;
};
