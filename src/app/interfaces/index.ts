interface IGetList {
    limit?: number;
    skip?: number;
    name?: number;
    id?: number;
}
interface IResponse<T = any> {
    data?: any;
    message: string;
    success: boolean;
}

export { IGetList, IResponse };
