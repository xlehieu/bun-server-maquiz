import docxConverter from 'docx-pdf';
import Docxtemplater from 'docxtemplater';
import { htmlToText } from 'html-to-text';
import path from 'path';
import PizZip from 'pizzip';
import * as XLSX from 'xlsx';
import * as QuizService from './quiz.service';
// Đọc file template.docx
// Bun thuần, không cần path
import { fileURLToPath } from 'url';
import { InternalServer } from '../../common/http-response';
import { constantsCf } from '../../constants';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// 👉 Đảm bảo đường dẫn đúng khi build
const filePath = path.join(process.cwd(), 'src', 'file', 'templateBaiTap.docx');

// Bun.file trả về Blob-like object
const file = Bun.file(filePath);

const contentBuffer = await file.arrayBuffer();

const contentBinary = Buffer.from(contentBuffer).toString('binary');

const collectionObj = {
    quiz: 'quiz',
};
// Set dữ liệu (ví dụ mảng users)
export const ExportPdf = async ({ collection, id }: any) => {
    try {
        // Tạo instance
        // nạp file đọc vào zip
        const zip = new PizZip(contentBinary);
        const doc = new Docxtemplater(zip, {
            paragraphLoop: true,
            linebreaks: true,
        });
        let data: any = {};
        if (collection === collectionObj.quiz) {
            const quiz = await QuizService.GetQuizById(id);
            data = { ...quiz };
            data?.quiz?.forEach((partItem: any) => {
                partItem.questions.forEach((question: any, index: number) => {
                    if (question.answers) {
                        question.isAnswers = true;
                        const newAnswers = [...question.answers];
                        question.answers = newAnswers.map((itemAnswer: any, index: number) => {
                            return {
                                ...itemAnswer,
                                content: htmlToText(itemAnswer.content),
                                // indexContent: index + 1,
                            };
                        });
                        // console.log('question.answers', question.answers);
                        // question.answers = [...newAnswers];
                        // console.log('question.answers', question.answers);
                    }
                    if (question.questionContent) {
                        question.questionContent = htmlToText(question.questionContent);
                        question.isQuestionContent = true;
                    }
                    if (question.matchQuestions) {
                        question.isMatchQuestions = true;
                        const newMatchQuestions = [...question.matchQuestions];
                        question.matchQuestions = newMatchQuestions.map((itemMatch: any, index: number) => {
                            return {
                                ...itemMatch,
                                questionContent: htmlToText(itemMatch.questionContent),
                                answer: htmlToText(itemMatch.answer),
                                // indexContent: index + 1,
                            };
                        });
                    }
                    // console.log(constantsCf.questionType[Number(question.questionType) || 1]);
                    question.questionType = constantsCf.questionType[Number(question.questionType) || 1];
                });
            });
        }
        // Render dữ liệu vào template
        doc.render(data);

        // Sinh file .docx
        const bufferDocx = doc.getZip().generate({
            type: 'nodebuffer',
            mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        });
        const uint8 = new Uint8Array(bufferDocx);
        const pdfBuffer = await convertDocxToPdf(bufferDocx);
        return pdfBuffer;
        // // Ghi ra file
    } catch (er) {
        console.log(er);
    }
};

const convertDocxToPdf = async (buffer: Buffer<ArrayBufferLike>) => {
    // 1. Tạo file tạm .docx
    const date = new Date().getTime();
    const tempDocxPath = `${process.cwd()}/src/file/tmp/tempDocx-${
        date + Math.random().toString(36).substring(2)
    }.docx`;
    console.log('tempDocxPath', tempDocxPath);
    await Bun.write(tempDocxPath, new Uint8Array(buffer));
    const file = Bun.file(tempDocxPath);
    if (file.size === 0) {
        throw InternalServer('Lỗi: đầu vào rỗng, file tạm ghi ra không có dữ liệu.');
    }
    console.log('Đã ghi file tạm');
    //2.
    const outputPdfPath = `${process.cwd()}/src/file/tmp/output-${date + Math.random().toString(36).substring(2)}.pdf`;
    console.log('outputPdfPath', outputPdfPath);
    return new Promise<Buffer>((resolve, reject) => {
        docxConverter(tempDocxPath, outputPdfPath, async (err: any, result: any) => {
            if (err) return reject(err);

            // 4. Đọc file PDF ra buffer nếu cần trả về cho client
            //Array buffer => buffer
            const pdfBuffer = Buffer.from(await Bun.file(outputPdfPath).arrayBuffer());

            // 5. Xoá file tạm
            Bun.file(tempDocxPath).delete();
            Bun.file(outputPdfPath).delete();
            // console.log(pdfBuffer);
            resolve(pdfBuffer);
        });
    });
};
// fs.writeFileSync(path.resolve(__dirname, 'output.docx'), buffer);
// app.get('/export-docx', (req, res) => {
//     const buffer = generateDocxBuffer({ users: [...] });

//     res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document');
//     res.setHeader('Content-Disposition', 'attachment; filename=report.docx');
//     res.send(buffer);
// });

//Xử lý excel

//config: [{
//col:1
//name:""
// }]
export const ImportFileToData = async (
    fileXlsx: any,
    collectionParams: string,
    configImport: any,
    startRow: number,
    propertyWrap?: string,
) => {
    const file = fileXlsx as File;
    console.log('file', file); // đã log ok
    // Đọc nội dung file thành Buffer
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    const workbook = XLSX.read(buffer, { type: 'buffer' });
    const dataSheet0 = Object.keys(workbook.Sheets)[0] as string;
    const sheet = workbook.Sheets[dataSheet0]; // hàng chuẩn
    //{
    //"10-Cơ bản": {}
    //"10-Nâng cao": {}
    //}
    // console.log(JSON.stringify(sheet));

    // console.log(workbook.Sheets);
    // Lấy phạm vi dữ liệu (ví dụ: A1:C10)
    //const range = XLSX.utils.decode_range(workbook.Sheets[dataSheet0]['!ref']!);
    //s :start - r : row
    // lặp từng dòng
    // console.log('range.s.r', range.s.r);
    // console.log('range.e.r', range.e.r); //sai => lấy theo sheet => lấy theo tổng sheet không lấy theo cell
    // console.log('range.s.c', range.s.c);
    // console.log('range.e.c', range.e.c);
    let arrKeys = Object.keys(workbook.Sheets[dataSheet0]);
    const setKeys = new Set(arrKeys);
    // arrKeys.forEach((item) => console.log(item));
    if (setKeys.has('!ref')) {
        setKeys.delete('!ref');
    }
    if (setKeys.has('!margins')) {
        setKeys.delete('!margins');
    }
    if (setKeys.has('!merges')) {
        setKeys.delete('!merges');
    }
    arrKeys = [...Array.from(setKeys)];
    // arrKeys.forEach((item) => console.log(item));
    console.log(arrKeys[setKeys.size - 1]);
    const endRow = Number(arrKeys[setKeys.size - 1].substring(1, arrKeys[setKeys.size - 1].length));
    // có 2 thuộc tính này nữa nên trừ 3
    // "!margins": {
    //   left: 0.75,
    //   right: 0.75,
    //   top: 1,
    //   bottom: 1,
    //   header: 0.5,
    //   footer: 0.5,
    // },
    // "!merges": [
    //   [Object ...], [Object ...], [Object ...], [Object ...]
    // ],
    const setCellName = new Set(
        arrKeys.map((key) => {
            if (key[0] !== '!') return key[0];
        }),
    );
    const startCol = 0;
    const endCol = setCellName.size;
    if (collectionParams === collectionObj.quiz) {
        const data = configImport[configImport.length - 1];
        const lenght = configImport.length - 1;
        console.log(lenght);
        for (let i = lenght; i < endCol; i++) {
            configImport.push({ ...data });
        }
    }
    const dataAll: any[] = [];
    const setCol0 = new Set();
    console.log(configImport);
    let currentIndexPart = 0;
    for (let rowNum = startRow; rowNum < endRow; rowNum++) {
        let dataOnRow: any = {};
        //lặp từng cột
        // có endCol thì lặp đến endCol -1
        let countAnswers = 0;
        for (let colNum = startCol; colNum < endCol; colNum++) {
            const cellAddress = XLSX.utils.encode_cell({ r: rowNum, c: colNum });
            // console.log('CellAddress', cellAddress);
            const cell = sheet?.[cellAddress];
            // console.log('CELL', cell);
            //nếu cấu hình bằng quiz
            if (collectionParams === collectionObj.quiz) {
                if (colNum === startCol && cell?.v) {
                    // console.log('TRƯỚC KHI GÁN LẠI', dataAll[currentIndexPart]);
                    setCol0.add(cell?.v);
                    dataAll[currentIndexPart] = {
                        [configImport?.[colNum].name]: cell.v,
                    };
                    // dataBigCount++;
                    // console.log(dataAll[currentIndexPart]);
                    break;
                }

                // console.log('dataAll[dataBigCount]', dataAll[dataBigCount]);
                // lấy theo cấu hình col
                // {
                //     partName:"",
                //     questions:[
                //         {
                //             questionContent
                //             questionType
                //              answers:[{}]
                //         }
                //     ]
                // }
                // nếu là ô cuối
                if (configImport?.[colNum]?.name) {
                    //nếu type mà khác với array thì cứ gán bằng luôn cell
                    //nếu type mà = với array thì cho vào trong questions
                    // nếu đã có dataAll [index hiện tại] chấm đến questions
                    //giả dụ đang ở cột 2 thì
                    if (configImport?.[colNum]?.type !== 'array' || !configImport?.[colNum].type) {
                        dataOnRow[configImport?.[colNum]?.name] = cell?.v ?? null;
                    }
                    //nếu là array đáp án
                    else if (configImport?.[colNum]?.type === 'array' && !isNaN(Number(dataOnRow['isCorrect']))) {
                        if (!dataOnRow[configImport?.[colNum]?.name]) {
                            dataOnRow[configImport?.[colNum]?.name] = [];
                        }
                        countAnswers++;
                        dataOnRow[configImport?.[colNum]?.name] = [
                            ...(dataOnRow[configImport?.[colNum]?.name] ?? []),
                            {
                                content: cell?.v || null,
                                isCorrect: Number(dataOnRow['isCorrect']) === countAnswers,
                            },
                        ];
                    }
                }
            }
        }
        //push data on row
        if (propertyWrap) {
            if (!dataAll[currentIndexPart][propertyWrap]) {
                dataAll[currentIndexPart][propertyWrap] = [dataOnRow];
            } else {
                dataAll[currentIndexPart][propertyWrap].push(dataOnRow);
            }
            if (sheet?.[XLSX.utils.encode_cell({ r: rowNum + 1, c: 0 })]) {
                // console.log('ĐÃ cộng');
                currentIndexPart++;
            }
        }
        // rowValues.push(cell ? cell.v : null); // .v để chỉ lấy dữ liệu
        // dataAll.push(dataOnRow);
        // console.log(`Dòng ${rowNum + 1}:`, rowValues);
        // // if(rowValues.every(item))
        // dataAll.push(rowValues);
    }
    console.log(JSON.stringify(dataAll));
    return dataAll;
    // vấn đề đang cần giải quyết là: hiện tại đã có dữ liệu của các dòng nhưng nếu xét theo trường hợp nếu dòng nào có 1 dữ liệu thì
    //  đó là part thì cũng sẽ sai thì nhỡ file có những dòng chỉ có 1 dòng thì cũng lỗi, => check cả cột xem có phải cột dầu không
};
