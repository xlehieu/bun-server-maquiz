import Classrooms from '../models/classroom.model';
import mongoose, { Types } from 'mongoose';
import User from '../models/user.model';
import { generateUniqueRandomString, uploadAndGetLink } from '../../utils';
import { imageClassThumbnailDefault } from '../../constants';
import Post from '../models/post.model';
import { BadRequest, Forbidden, InternalServer, NotFound, Ok } from '../../common/http-response';
import { BodyUpdateClassroom } from '../../@types/classroom.type';
import { UserInfoToken } from '../../@types/token.type';
import ClassExams, { IClassExam } from '../models/classExam.model';
import { getListExamAttemptUser } from './examAttempt.service';
import dayjs from 'dayjs';
export const getUserClassrooms = async ({ userInfo }: { userInfo: UserInfoToken }) => {
    const findUser = await User.findById(userInfo.id);
    if (!findUser) throw { status: 404, message: 'Không tìm thấy người dùng' };
    const teacherId =
        userInfo?.id && Types.ObjectId.isValid(userInfo.id) ? userInfo.id : new Types.ObjectId(userInfo.id);
    const myClassrooms = await Classrooms.find({ teacher: teacherId })
        .select(['name', 'classCode', 'thumb', 'subject'])
        .populate('teacher', 'name avatar');
    //toán tử in, tìm các phần tử trong dánh sách, như trên là tìm _id của Classroom nào có trong enrolledClassrooms
    const enrolledClassrooms = await Classrooms.find({
        _id: {
            $in: findUser.enrolledClassrooms,
        },
    })
        .select(['name', 'classCode', 'thumb']) // chỉ lấy trường name, classCode, thumb của classroom
        .populate('teacher', 'name avatar'); // ref đến bảng teacher và lấy name và avatar của teacher
    //nếu muốn bỏ id thì chỉ cần thêm -id vào là ok
    return {
        success: true,
        message: 'successfully fetched',
        data: {
            myClassrooms,
            enrolledClassrooms,
        },
    };
};
export const createClassroom = async ({ userInfo, name, subject }: any) => {
    if (!name?.trim() || !subject?.trim()) {
        if (!mongoose.Types.ObjectId.isValid(userInfo?.id)) {
            throw NotFound('Không tìm thấy người dùng');
        }
        throw BadRequest('Thiếu dữ liệu');
    }
    const teacher = await User.findById(new Types.ObjectId(userInfo?.id));
    if (!teacher) throw NotFound('Không tìm thấy giáo viên');
    //tạo lớp class code
    let classCode = generateUniqueRandomString(6);
    let classCodeExists = await mongoose.models.classrooms.exists({ classCode });
    // kiểm tra xem có trùng không?
    while (classCodeExists) {
        classCode = generateUniqueRandomString(6);
        classCodeExists = await mongoose.models.classrooms.exists({ classCode });
    }
    classCode = classCode;
    const thumb = imageClassThumbnailDefault[Math.floor(Math.random() * imageClassThumbnailDefault.length)];
    const classroom = await Classrooms.create({
        name,
        subject,
        teacher: userInfo.id,
        thumb,
        classCode,
    });
    teacher.myClassrooms.push(classroom.id);
    await teacher.save();
    if (!classroom) throw InternalServer("Can't create classroom");
    return Ok({ data: classroom });
};
export const getClassroomDetail = async (userId: string, classCode: string) => {
    if (!classCode || (typeof classCode === 'string' && !classCode?.trim())) {
        throw BadRequest();
    }
    const classroomDetail = await Classrooms.findOne({ classCode: classCode })
        .select('classCode name posts students subject teacher thumb classExams')
        .populate('teacher', '_id name avatar')
        .populate('students', '_id name avatar email')
        .lean();
    if (classroomDetail?.isAdminDisabled) throw Forbidden('Lớp học đã bị admin chặn');
    // Check user trong lớp học
    let checkUserInClass =
        classroomDetail?.students.findIndex((student) => student._id.equals(userId)) !== -1 ||
        classroomDetail.teacher._id.equals(userId);
    if (!classroomDetail || !checkUserInClass) throw NotFound('Không tìm thấy lớp học');
    const posts = await Post.find({ classroomId: classroomDetail._id })
        .select('createdBy content createdAt quizzes')
        .populate('quizzes', 'name subject slug thumb')
        .populate('createdBy', 'avatar name email')
        .lean();
    const classExams = await ClassExams.find({ classId: classroomDetail._id })
        .populate({
            path: 'quizId',
            select: '-__v -quiz',
        })
        .select('-__v -quiz')
        .lean();

    const examAttempt = await getListExamAttemptUser(userId, String(classroomDetail._id));
    const data = {
        ...classroomDetail,
        posts: posts.map((post) => {
            return {
                ...post,
                type: 'post',
            };
        }),
        classExams: classExams.map((exam) => {
            const isExpired = dayjs().isAfter(dayjs(exam.endTime));
            const isOpen = dayjs().isAfter(dayjs(exam.startTime)) && !isExpired;
            const { quizId, ...rest } = exam;
            return {
                ...rest,
                type: 'classExam',
                status: isExpired ? 'closed' : isOpen ? 'open' : exam.status,
                quizInfo: quizId,
                isExpired,
                isOpen,
            };
        }), // giống thằng post nhưng sẽ dùng vào logic khác và chỉ có 1 bài thi
        examAttempt, // examAttempt sẽ chứa classExamId nếu không có nghĩa là chưa làm
    };
    return Ok({
        data,
    });
};
export const enrollInClassroom = async ({ userInfo, classCode }: { userInfo: any; classCode: string }) => {
    const userId = userInfo?.id && Types.ObjectId.isValid(userInfo.id) ? userInfo.id : null;
    const findUser = await User.findById(userId);
    if (!classCode || !findUser) {
        throw BadRequest('Mã lớp là trường bắt buộc');
    } else if (!findUser) {
        throw NotFound('User not found');
    }
    const classroomDetail = await Classrooms.findOne({ classCode: classCode });
    if (!classroomDetail) throw NotFound('Không tìm thấy dữ liệu lớp họcccc');
    if (classroomDetail.students.some((student) => student == userId)) {
        throw BadRequest('Bạn đã ở trong lớp học rồi!!!');
    }
    classroomDetail?.students.push(userId);
    findUser.enrolledClassrooms.push(classroomDetail.id);
    const saveClass = await classroomDetail?.save();
    const saveUser = await findUser.save();
    if (saveClass && saveUser) return Ok({ data: true });
    throw InternalServer('Lỗi');
};
export const updateClassroom = async ({
    userInfo,
    classCode,
    name,
    subject,
    thumb,
}: { userInfo: UserInfoToken } & BodyUpdateClassroom) => {
    if (!classCode) throw BadRequest('Mã lớp là trường bắt buộc');
    const classInfo = await Classrooms.findOne({ classCode });
    if (!classInfo) throw NotFound('Không tìm thấy lớp học');
    if (!name?.trim() || !subject?.trim()) throw BadRequest('Thiếu  dữ liệu đầu vào');
    if (classInfo.teacher.toString() !== userInfo.id.toString()) throw Forbidden('Bạn không có quyền');
    classInfo.name = name;
    classInfo.subject = subject;
    classInfo.thumb = (await uploadAndGetLink(thumb, 'classroom')) || classInfo.thumb;
    classInfo.save();
    return Ok({ data: classInfo });
};
