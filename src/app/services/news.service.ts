import News from '../models/news.model';
import { BadRequest, Forbidden, NotFound, Ok } from '../../common/http-response';

export const getNews = async () => {
    const news = await News.find().sort({ createdAt: -1 });
    return Ok({ data: news });
};
export const createNews = async ({ userInfo, title, content }: any) => {
    // const user = req.userInfo;
    // const { title, content } = req.body;
    if (!content || !title) return BadRequest('Title and content is required');
    const news = await News.create({
        title,
        content,
        createBy: userInfo.id,
    });
    return Ok({ message: 'Tạo tin tức thành công', data: news });
};

export const updateNews = async ({ usesrInfo, idNews, title, content }: any) => {
    // const { id } = req.params;
    // const { title, content } = req.body;
    if (!content || !title) throw BadRequest('Title and content is required');
    const news = await News.findById(idNews);
    if (!news) throw NotFound('News not found');
    if (news.createBy.toString() !== usesrInfo.id) throw Forbidden('Bạn không có quyền sửa tin tức này');
    news.title = title;
    news.content = content;
    await news.save();
    return Ok({ data: news });
};
export const deleteNews = async (id: string) => {
    if (!id) throw BadRequest('Id is required');
    const news = await News.delete({ _id: id });
    return Ok({ message: 'Xóa tin tức thành công' });
};
