import { SalesByCustomersProduct } from './sales-by-customer-product.model';
import { SalesData } from './sales-data-and-return-data.model';
import { SalesReturnData } from './sales-data-and-return-data.model';

export class SalesByCustomer {
  salesData!: SalesData[];
  salesReturnData!: SalesReturnData[];
}