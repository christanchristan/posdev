import { Extra } from "./extras";

export class ExtraPagination {
    page!: number;
    pages!: number;
    pageSize!: number;
    rows!: number;
    data?: Extra[];

    constructor(page: number, pages: number, pageSize: number, rows: number) {
        this.page = page;
        this.pages = pages;
        this.pageSize = pageSize;
        this.rows = rows;
    }

}