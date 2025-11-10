import { CounterSalesResponse } from "./sales_counter.model";

export class CounterSalesResponsePagination {
    page!: number;
    pages!: number;
    pageSize!: number;
    rows!: number;
    data?: CounterSalesResponse[];
}