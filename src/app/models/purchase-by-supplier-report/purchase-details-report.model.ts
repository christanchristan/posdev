import { PurchaseProducts } from "./purchase-products-report.model";

export class PurchaseDetails {
  purchaseCode!: string;
  date!: string;
  products!: PurchaseProducts[]
}