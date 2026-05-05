import { Ok } from '../../common/http-response';
import { IResponse } from '../interfaces';
import * as FileService from '../services/file.service';
import * as QuizService from '../services/quiz.service';
export const ExportPdf = async ({ body }: any): Promise<IResponse> => {
    const pdfBuffer = await FileService.ExportPdf({
        collection: body.collection,
        id: body.id,
    });
    // set.headers['Content-Type'] = 'application/pdf';
    // set.headers['Content-Disposition'] = 'attachment; filename=result.pdf';
    return Ok({ data: pdfBuffer });
};
export const ImportDataByXLSX = async ({ body }: any): Promise<IResponse> => {
    const configImport = [
        {
            name: 'partName',
        },
        {
            name: 'questionType',
        },
        {
            name: 'questionContent',
        },
        {
            name: 'isCorrect',
        },
        {
            name: 'answers',
            //colTo sẽ bằng cột cuối kết thúc
            type: 'array',
        },
    ];
    const dataImport: any[] = await FileService.ImportFileToData(body.file, 'quiz', configImport, 2, 'questions');
    const id: string = body.id;
    const dataCleaning = await QuizService.DataCleaning(dataImport);
    const res = await QuizService.SaveQuizDataImport({
        id: id,
        quiz: dataCleaning,
    });
    return res;
};
