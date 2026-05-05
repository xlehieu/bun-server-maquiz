import * as lodash from 'lodash';
import { Types } from 'mongoose';
import { v7 as uuidv7 } from 'uuid';
import { BodyCreateGeneralInformationQuiz, BodyUpsertQuestionQuiz } from '../../@types/quiz.type';
import { BadRequest, Forbidden, NotFound, Ok, Unauthorized } from '../../common/http-response';
import { db } from '../../db/mongodb';
import { uploadAndGetLink } from '../../utils';
import Quiz, { IPart, IQuiz } from '../models/quiz.model';
import User from '../models/user.model';
import { getCollectionService } from './collection.service';
export const getQuizzes = async ({ userInfo, limit, skip }: any) => {
    // Validate ObjectId
    if (!Types.ObjectId.isValid(userInfo.id)) {
        throw Unauthorized();
    }

    // Kiểm tra user tồn tại
    const findUser = await User.findById(userInfo.id);
    if (!findUser) {
        throw Unauthorized();
    }

    // Parse limit và skip với default values
    const parsedLimit = Math.max(1, Number(limit) || 12);
    const parsedSkip = Math.max(0, Number(skip) || 0);

    // Aggregate pipeline
    const quizzes = await Quiz.aggregate([
        {
            $match: {
                user: new Types.ObjectId(userInfo.id),
                isDisabled: false,
            },
        },
        {
            $sort: {
                createdAt: -1,
            },
        },
        {
            $facet: {
                // Pipeline đếm tổng số documents
                metadata: [
                    {
                        $count: 'total',
                    },
                ],
                // Pipeline lấy data với pagination
                data: [
                    {
                        $skip: parsedSkip,
                    },
                    {
                        $limit: parsedLimit,
                    },
                ],
            },
        },
    ]);

    const total = quizzes[0]?.metadata[0]?.total || 0;
    const totalPages = Math.ceil(total / parsedLimit);
    const currentPage = Math.floor(parsedSkip / parsedLimit) + 1;

    // Format kết quả trả về
    const result = {
        total,
        quizzes: quizzes[0]?.data || [],
        currentPage,
        totalPages,
    };

    return Ok({
        message: 'Successfully fetched quizzes',
        data: result,
    });
};
export const getQuizDetail = async ({ quizId, userId }: { quizId: string; userId: string }) => {
    //id -query
    if (!quizId) {
        throw BadRequest('Có lỗi trong quá trình tìm');
    }
    const quiz = await Quiz.findById(new Types.ObjectId(quizId)).select('-__v').lean();
    if (!quiz || (quiz?.isDisabled && !quiz.user.equals(userId))) {
        throw NotFound('Quiz not found');
    }
    if (quiz.isAdminDisabled) throw Forbidden();
    const quizReturn: Partial<IQuiz> = {
        ...quiz,
        quiz: quiz.quiz.map((part) => ({
            ...part,
            partId: part?.partId || uuidv7(),
            questions: part.questions.map((question) => ({
                ...question,
                questionId: question.questionId || uuidv7(),
            })),
        })),
    };
    return Ok({ message: 'Successfully fetched quiz', data: quizReturn });
};
// tạo bài trác nghiệm -- tạo thông tin chung
export const createGeneralInfoQuiz = async ({
    userInfo,
    body,
}: {
    userInfo: any;
    body: BodyCreateGeneralInformationQuiz;
}) => {
    const { name, description, subject, school, topic, schoolYear, educationLevel, thumb, isUseChatBot } = body;
    const findUser = await User.findById(userInfo.id);
    if (!findUser) {
        throw Unauthorized();
    }
    if (!thumb.startsWith('http')) {
        var urlThumb = await uploadAndGetLink(thumb, `${userInfo.id}/quiz`);
    }
    const quiz = new Quiz({
        name,
        description,
        subject,
        school,
        topic,
        schoolYear,
        educationLevel,
        user: findUser.id,
        thumb: urlThumb ?? thumb,
        quiz: [],
        isUseChatBot,
    });
    const save = await quiz.save();
    if (save && save._id instanceof Types.ObjectId) {
        findUser?.quizzes.push(new Types.ObjectId(save._id));
        await findUser?.save();
        return Ok({ message: 'Successfully create quizzes', data: quiz });
    }
    throw NotFound();
};
// Thêm câu hỏi
const isValidCreateQuestion = (body: BodyUpsertQuestionQuiz): boolean => {
    if (body.matchQuestions) return true;
    else if (
        body.quizId &&
        body.partId &&
        body.questionType &&
        body.questionContent &&
        body.answers &&
        body.answers.length > 0
    )
        return true;
    return false;
};
// THÊM MỚI CÂU HỎI
export const createQuestion = async (body: BodyUpsertQuestionQuiz) => {
    const { quizId, partName, questionType, questionContent, answers, matchQuestions, partId, questionId } = body;
    if (!isValidCreateQuestion(body)) {
        throw BadRequest('Vui lòng kiểm tra lại thông tin câu hỏi');
    }
    const findQuiz = await Quiz.findById(quizId);
    if (!findQuiz) {
        throw NotFound('Quiz not found');
    }
    const checkPart = findQuiz.quiz.findIndex((part: IPart) => {
        return part.partId === partId;
    });
    let question = {
        questionType: Number(questionType),
        questionId,
    };
    if ([1, 2].includes(questionType))
        question = { questionType: Number(questionType), questionContent, answers } as any;
    else if (questionType === 3) question = { questionType: Number(questionType), matchQuestions } as any;
    if (checkPart !== -1) {
        findQuiz.quiz[checkPart].questions.push(question as any);
    } else {
        const newPart = {
            partName: partName,
            partId: partId,
            questions: [question],
            isDisabled: false,
        };
        findQuiz.quiz.push(newPart as any);
    }
    const saveQuiz = await findQuiz.save();
    return Ok({ message: 'Successfully create question', data: saveQuiz });
};

//chỉnh sửa thông tin chung
export const updateQuizGeneralInfo = async ({
    userInfo,
    body,
    id,
}: {
    userInfo: any;
    body: BodyCreateGeneralInformationQuiz;
    id: string;
}) => {
    const { name, description, subject, school, topic, schoolYear, educationLevel, thumb, isUseChatBot } = body;
    const findQuiz = await Quiz.findById(id);
    if (!findQuiz) {
        throw NotFound('Quiz not found');
    }
    if (!thumb.startsWith('http')) {
        var urlThumb = await uploadAndGetLink(thumb, `${userInfo.id}/quiz`); //base64, tên folder ảnh (userId/quiz)
    }
    findQuiz.name = name;
    findQuiz.description = description;
    findQuiz.subject = subject;
    findQuiz.school = school;
    findQuiz.topic = topic;
    findQuiz.schoolYear = schoolYear;
    findQuiz.educationLevel = educationLevel;
    findQuiz.thumb = urlThumb ?? thumb;
    findQuiz.isUseChatBot = isUseChatBot;
    const infoSave = await findQuiz.save();
    if (infoSave)
        return Ok({
            message: 'Successfully updated quiz general information',
            data: infoSave,
        });
    throw NotFound('Cập nhật bài trắc nghiệm thất bại');
};
// Chỉnh sửa câu hỏi
export const updateQuizQuestion = async (body: BodyUpsertQuestionQuiz) => {
    const findQuiz = await Quiz.findById(body.quizId);
    if (!findQuiz) {
        throw NotFound('Quiz not found');
    }
    const dataPart = findQuiz.quiz.find((part) => part.partId === body.partId);
    //nếu là phần thi mới thì push thêm
    const { questionId, questionType } = body;
    let question = {
        questionId,
        questionType,
    };
    if ([2, 1].includes(questionType))
        question = { ...question, questionContent: body.questionContent, answers: body.answers } as any;
    else if (questionType == 3) question = { ...question, matchQuestions: body.matchQuestions } as any;
    if (!dataPart) {
        const newPart = {
            partId: body.partId,
            partName: body.partName,
            questions: [question],
            isDisabled: false,
        };
        findQuiz.quiz.push(newPart as any);
    } else {
        // Nếu có part rồi
        const dataQuestion = dataPart.questions.find((question) => question.questionId === body.questionId);
        // Cập nhật partName nếu partname thay đổi
        dataPart.partName = body.partName;
        if (!dataQuestion) {
            dataPart.questions = dataPart.questions.map((question) => ({
                ...question,
                questionId: question?.questionId || uuidv7(),
            }));
            dataPart.questions.push(question);
        } else {
            if ([1, 2].includes(questionType)) {
                dataQuestion.answers = body.answers;
                dataQuestion.questionContent = body.questionContent;
                dataQuestion.questionId = question.questionId;
            } else {
                dataQuestion.matchQuestions = body.matchQuestions;
                dataQuestion.questionId = question.questionId;
            }
        }
    }
    const saveQuiz = await findQuiz.save();
    if (saveQuiz)
        return Ok({
            message: 'Successfully updated quiz question',
            data: saveQuiz,
        });
    throw NotFound('Quiz not found');
};
// xem trước khi làm bài
export const getQuizPreview = async ({ userInfo, slug }: any) => {
    console.log('userInfo', userInfo);
    // const { slug } = req.params;
    // const userInfo = req.userInfo;
    const findQuiz = await Quiz.findOne({ slug: slug })
        .select(
            'name description subject school thumb quiz accessCount examCount createdAt topic educationLevel schoolYear slug isDisabled isAdminDisabled isUseChatBot',
        )
        .populate('user', 'name avatar');
    console.log(findQuiz);
    if (!findQuiz || (findQuiz.isDisabled && !findQuiz.user._id.equals(userInfo.id))) throw NotFound('Quiz not found');
    // if (!findQuiz) throw NotFound('Quiz not found');
    if (findQuiz?.isAdminDisabled) throw Forbidden();
    findQuiz.accessCount++;
    findQuiz.save(); // không dùng await cho server nhanh =))))))))
    // nếu đăng nhập rồi thì lấy id ở token ra để thêm vào quiz Access History
    if (userInfo?.id) {
        const findUser = await User.findById(userInfo?.id);
        if (findUser) {
            if (!findUser.quizAccessHistory.includes(findQuiz.id)) {
                findUser.quizAccessHistory?.push(findQuiz!.id);
                findUser.save();
            }
        }
    }
    return Ok({ message: 'Successfully fetched quiz', data: findQuiz });
};
//
export const getQuizForExam = async (slug: string) => {
    // const { slug } = req.params;
    const findQuiz = await Quiz.findOne({ slug: slug });
    if (!findQuiz) throw NotFound('Quiz not found');
    const findUser = await User.findById(findQuiz.user);
    if (!findUser) throw Unauthorized();
    findQuiz.examCount = Number(findQuiz.examCount + 1);
    await findQuiz.save();
    return Ok({
        message: 'Successfully fetched',
        data: findQuiz,
    });
};

// tìm bài trắc nghiệm
export const getDiscoveryQuizzes = async (query: any) => {
    const { limit, skip, subject, schoolYear, educationLevel, name, school } = query;
    console.log('query', query);
    // Khởi tạo điều kiện lọc rỗng (không lọc nếu không có gì)
    const matchStage: any = {
        isDisabled: false,
    };
    // chỗ này không cần toán tử match với isDiabled vì là lọc đơn giản
    // Tìm kiếm theo tên nếu có
    if (name && typeof name === 'string') {
        matchStage.$or = [
            { nameNoAccent: { $regex: new RegExp(name, 'i') } },
            { name: { $regex: new RegExp(name, 'i') } },
        ];
    }

    // Lọc theo subject nếu có
    if (subject && typeof subject === 'string') {
        const subjectArray = subject.split(',');
        if (subjectArray.length > 0) {
            matchStage.subject = { $in: subjectArray };
        }
    }
    if (school && typeof school === 'string') {
        const schoolArr = school.split(',');
        if (schoolArr.length > 0) {
            matchStage.school = { $in: schoolArr };
        }
    }
    // if (subject && typeof subject === 'string') {
    //     const subjects = subject.split(',');
    //     if (subjects.length > 0) {
    //         matchStage.subject = { $in: subjects };
    //     }
    // }
    // Lọc theo schoolYear nếu có
    if (schoolYear && typeof schoolYear === 'string') {
        const [startYear, endYear] = schoolYear.split(',');
        if (startYear && endYear) {
            matchStage.schoolYear = {
                $gte: Number(startYear),
                $lte: Number(endYear),
            };
        }
    }

    // Lọc theo educationLevel nếu có
    if (educationLevel && typeof educationLevel === 'string') {
        const educationLevelArray = educationLevel.split(',');
        if (educationLevelArray.length > 0) {
            matchStage.educationLevel = { $in: educationLevelArray };
        }
    }

    const aggregationPipeline: any[] = [];

    // Chỉ thêm `$match` nếu có điều kiện lọc
    if (Object.keys(matchStage).length > 0) {
        aggregationPipeline.push({ $match: matchStage });
    }
    aggregationPipeline.push({
        $sort: {
            createdAt: -1,
        },
    });
    aggregationPipeline.push({
        $facet: {
            metadata: [{ $count: 'total' }],
            data: [
                { $skip: isNaN(Number(skip)) ? 0 : Number(skip) },
                { $limit: isNaN(Number(limit)) ? 12 : Number(limit) },
            ],
        },
    });

    const quizzes = await Quiz.aggregate(aggregationPipeline);
    const data = Object.assign(quizzes[0].metadata[0] || { total: 0 }, {
        quizzes: quizzes[0].data,
    });
    if (data) {
        return Ok({ message: 'Successfully fetched', data: data });
    }
    throw NotFound('Quiz not found');
};
// soft delete
export const deleteQuiz = async (id: string) => {
    if (!id || !Types.ObjectId.isValid(id)) throw BadRequest('Id is valid');
    const findQuiz = await Quiz.findById(id);
    if (findQuiz) {
        const deleteInfo: any = await Quiz.delete({ _id: id });
        if (deleteInfo?.matchedCount > 0) {
            return Ok({
                message: 'Bài trắc nghiệm đã xóa thành công',
                data: { id: findQuiz._id },
            });
        }
        throw 'Xóa không thành công';
    }
    throw NotFound('Quiz not found');
};
export const setUserDisabledQuiz = async (id: string) => {
    const quiz = await Quiz.findByIdAndUpdate(id, [{ $set: { isDisabled: { $not: '$isDisabled' } } }], {
        new: true,
    });
    if (!quiz) throw NotFound();
    return quiz;
};
export const SaveQuizDataImport = async ({ id, quiz }: { id: string; quiz: any[] }) => {
    if (!Types.ObjectId.isValid(id)) throw BadRequest();
    const findQuiz = await Quiz.findById(new Types.ObjectId(id));
    if (!findQuiz) throw NotFound();
    findQuiz.quiz = quiz;
    const saveQuiz = await findQuiz.save();
    return Ok({ data: saveQuiz });
};
// let dataCol = cell?.v ?? null;
//                         if (configImport?.[colNum]?.name === 'questionType') {
//                             dataCol = questionType.findIndex((item) => item === dataCol) + 1;
//                         }
export const DataCleaning = async (importData: any[]) => {
    const questionTypes = await getCollectionService({
        collection: 'questionType',
    });
    const questionTypeSet = new Set(questionTypes?.map((item) => item?.MaMuc));
    importData.forEach((partItem) => {
        partItem.isDisabled = false;
        if (!partItem.questions || !Array.isArray(partItem.questions)) return;
        partItem.questions = partItem.questions.filter((itemQuestions: any) => {
            return !lodash.isEmpty(itemQuestions);
        });
        partItem.questions.forEach((itemQuestions: any) => {
            delete itemQuestions.partName;
            if (questionTypeSet.has(itemQuestions.questionType)) {
                //check nếu kiểu câu hỏi hiện tại là string thi đổi về số
                itemQuestions.questionType = questionTypes?.find(
                    (item) => item.TenMuc === itemQuestions.questionType,
                )?.MaMuc;
            } else if (!questionTypeSet.has(itemQuestions.questionType)) {
                itemQuestions.questionType = 1;
            }

            if (itemQuestions.answers && Array.isArray(itemQuestions.answers)) {
                itemQuestions.answers;
            }
        });
    });
    return importData;
};
export const GetQuizById = async (id: string) => {
    if (!id || !Types.ObjectId.isValid(id)) throw BadRequest();
    const quiz = await db?.collection('quizzes').findOne({ _id: new Types.ObjectId(id) });
    // console.log(quiz);
    return quiz;
};
// export const migrateQuizIds = async () => {
//     try {
//         console.log('Starting migration');

//         if (!mongoose.connection.db) {
//             throw new Error('Database connection not established');
//         }

//         const collection = mongoose.connection.db.collection('quizzes');
//         const quizzes = await collection.find({}).toArray();

//         console.log(`Found ${quizzes.length} quizzes to migrate`);

//         let migratedCount = 0;

//         for (const quiz of quizzes) {
//             const updates: Record<string, string> = {};

//             if (quiz.quiz && Array.isArray(quiz.quiz)) {
//                 quiz.quiz.forEach((part: any, partIndex: number) => {
//                     // Thay thế TẤT CẢ partId bằng UUID v7 mới
//                     updates[`quiz.${partIndex}.partId`] = uuidv7();

//                     // Thay thế TẤT CẢ questionId bằng UUID v7 mới
//                     if (part.questions && Array.isArray(part.questions)) {
//                         part.questions.forEach((question: any, qIndex: number) => {
//                             updates[`quiz.${partIndex}.questions.${qIndex}.questionId`] = uuidv7();
//                         });
//                     }
//                 });
//             }

//             if (Object.keys(updates).length > 0) {
//                 await collection.updateOne({ _id: quiz._id }, { $set: updates });
//                 migratedCount++;
//                 console.log(`Migrated quiz: ${quiz._id} - replaced ${Object.keys(updates).length} IDs with v7`);
//             }
//         }

//         console.log(`Migration completed! Migrated ${migratedCount} quizzes to UUID v7.`);
//         process.exit(0);
//     } catch (error) {
//         console.error('Migration failed:', error);
//         process.exit(1);
//     }
// };
