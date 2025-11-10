import { ResturantOrder } from "./resturantOrder.model";

export class ResturantOrderPagination {
    page: number;
    pages: number;
    pageSize: number;
    rows: number;
    data?: ResturantOrder[];

    constructor(page: number, pages: number, pageSize: number, rows: number) {
        this.page = page;
        this.pages = pages;
        this.pageSize = pageSize;
        this.rows = rows;
    }

}