import { SalesProduct } from "./create_sales.model";
export class SalesReturn {
    reference!: string;
    salesReturnDate!: string;
    description!: string;
    discount!: string;
    storeId!: string;
    products!: SalesProduct[];
    transType!: string;
    actionType!: string;
    customerId!: string;
    companyId!: string;
    userId!: string;
}