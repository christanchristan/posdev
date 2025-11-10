import { PurchaseDetails } from "./purchase-details-report.model";

export class PurchaseBySupplierReport {
  supplier!: string;
  details!: PurchaseDetails[];
}