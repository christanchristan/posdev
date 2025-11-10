import { SalesProduct } from "./create_sales.model";
export class CreateSalesReturn {
    // reference!: string; // I reatined this ref
    salesReturnDate!: string; // dateTime
    description!: string;
    discount!: number;
    storeId!: string;
    products!: SalesProduct[];
    transType!: string; //sales
    actionType!: string; // credit or debit
    customerId!: string; // WALK-IN CUSTOMER ID
    companyId!: string;
    userId!: string;
}


