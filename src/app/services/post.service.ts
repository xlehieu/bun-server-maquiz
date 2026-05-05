import { Types } from 'mongoose';
import { BadRequest, Forbidden, NotFound, Ok } from '../../common/http-response';
import Classrooms from '../models/classroom.model';
import Post from '../models/post.model';
import User from '../models/user.model';
import { BodyCreatePost } from '../../@types/post.type';
import { sendNotificationClassAnnouncement } from './emailSender.service';

export const createPost = async ({ userInfo, classroomId, content, quizzes }: { userInfo: any } & BodyCreatePost) => {
    // const user = req.userInfo;
    console.log('userInfouserInfouserInfouserInfo', userInfo);
    // const { classroomId, content, quizzes } = req.body;
    if (!classroomId || !content || !userInfo?.id) {
        throw BadRequest('Thiếu dữ liệu');
    }
    const findUser = await User.findById(userInfo.id);
    if (!findUser) {
        throw NotFound('User không tồn tại');
    }
    const classroom = await Classrooms.findById(classroomId).populate({
        path: 'students',
        select: 'email',
    });
    if (!classroom) {
        throw NotFound('Class không tồn tại');
    }
    const post = await Post.create({
        classroomId,
        content,
        createdBy: findUser.id,
        quizzes: [...(quizzes ?? [])],
    });
    const studentEmailList = classroom.students.map((student: any) => student.email);
    sendNotificationClassAnnouncement(
        studentEmailList,
        classroom?.classCode || '',
        classroom?.name || '',
        classroom.subject,
    );
    if (post) {
        return Ok({ data: post });
    }
    throw NotFound('Posts not found');
};
export const getPostsByClassroomId = async (classroomId: string) => {
    if (!classroomId) {
        throw BadRequest('Thiếu dữ liệu');
    }
    const posts = await Post.find({ classroomId })
        .populate('createdBy', 'name avatar')
        .populate('quizzes', 'name slug thumb subject');
    if (!posts || posts.length === 0) {
        throw NotFound('Posts not found');
    }
    return Ok({ data: posts });
};
export const deletePostByPostId = async ({ userInfo, id }: any) => {
    // const { id } = req.params;
    // const user = req.userInfo;
    if (!Types.ObjectId.isValid(id)) throw BadRequest('Id is required');
    const post = await Post.findById(id);
    if (!(post?.createdBy == userInfo.id)) {
        throw Forbidden();
    }
    const postDeleteInfo: any = await Post.deleteById(id);
    if (postDeleteInfo.matchedCount > 0) {
        return Ok({ message: 'successfully deleted' });
    }
    return NotFound('Posts not found');
};
