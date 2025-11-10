import { Revenue } from "./revenue.model";
import { Expenses } from "./exepenses.model";
export class IncomeStatement {
  Revenues!: Revenue;
  Expenses!: Expenses;
  NetIncomeLoss!: number;
}