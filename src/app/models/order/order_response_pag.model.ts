import { OrdersResponse } from "./orders_response.model";

export class OrdersResponsePagination {
  page!: number;
  pages!: number;
  pageSize!: number;
  rows!: number;
  data?: OrdersResponse[];
}
