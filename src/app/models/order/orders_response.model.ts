import { Company } from "../company/company.model";
import { Creator } from "../creator.model";
import { Menu } from "../menu/menu";
import { Extras } from "../extras/extras.model";
import { Store } from "../store/store.model";
import { Customer } from "../customer/customer.model";
import { Transaction } from "../transaction/transaction.model";

export class OrdersResponse {
  _id!: string;
  reference!: string;
  restaurantTable!: string;
  salesCode!: string;
  description!: string;
  storeId!: string;
  menu!: Menu[];
  extras!: Extras[];
  transactionId!: string;
  orderDate!: string;
  taxBreakDown!: TaxBreakDown[];
  discount!: number;
  totalTax!: number;
  totalExtras!: number;
  totalPriceWithModifiers!: number;
  totalBeforeTaxAndDiscount!: number;
  totalAmount!: number;
  orderType!: string;
  orderStatus!: number;
  paymentStatus!: number;
  minutesTakenToStartPreparation!: number;
  actionType!: string;
  customerId!: string;
  companyId!: string;
  companyType!: string;
  createdBy!: string;
  createdOn!: string;
  updatedOn!: string;
  id!: string;
  customer!: string;
  store!: string;
  company!: string;
  creator!: string;
}

export class SProduct {
  productId!: string;
  name!: string;
  quantity!: number;
  salesPrice!: number;
  totalAmount!: number;
  image!: string;
  code!: string;
}

export class TaxBreakDown {
  name!: string;
  rate!: string;
  amount!: number;
  _id!: string;
  id!: string;
}
