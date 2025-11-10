export class CustomerSales {
  name!: string;
  details!: SalesData[];
}

export class SalesData {
  products!: ProductsDetail[];
}

export class ProductsDetail {
  OrderType!: string;
  saleCode!: string;
  date!: string;
  name!: string;
  category!: string;
  quantity!: number;
  salesPrice!: number;
  totalAmount!: number;
}
