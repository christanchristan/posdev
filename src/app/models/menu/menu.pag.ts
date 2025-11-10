import { Menu } from "./menu";

export class MenuPagination {
    page!: number;
    pages!: number;
    pageSize!: number;
    rows!: number;
    data?: Menu[];

    constructor(page: number, pages: number, pageSize: number, rows: number) {
        this.page = page;
        this.pages = pages;
        this.pageSize = pageSize;
        this.rows = rows;
    }

}