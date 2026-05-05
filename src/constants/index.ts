import { t } from 'elysia';

const questionType = {
    1: 'Một đáp án',
    2: 'Nhiều đáp án',
    3: 'Nối đáp án',
};
export const constantsCf: any = {
    uploadAvatars: 'uploadAvatars',
    uploadQuizThumbnails: 'uploadQuizThumbnails',
    questionType: questionType,
};
export const imageClassThumbnailDefault = [
    'https://cdn.satelliteco.com/wp-content/uploads/2016/02/satellite-portable-classroom-school.jpg',
    'https://www.responsiveclassroom.org/wp-content/uploads/2016/04/DSC_2388-1024x682.jpg',
    'https://blog.tcea.org/wp-content/uploads/2024/10/Ideaogram-diverse-middle-school-students-working-in-centers-in-class.png',
    'https://digitalpromise.org/wp-content/uploads/2016/02/piedmont.blendedstationswide.jpg',
];

export const queryList = t.Object({
    limit: t.Optional(t.Number()),
    skip: t.Optional(t.Number()),
});
