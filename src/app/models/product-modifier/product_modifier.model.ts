import { Company } from "../company/company.model";
import { Creator } from "../creator.model";
import { Modifier } from "../modifiers/modifiers.model";

export class ProductModifier {
  id!: string;
  name!: string;
  price!: number;
  modifierId!: string;
  createdOn!: string;
  modifier!: Modifier;
  company!: Company;
  creator!: Creator;
  companyId?: string;
  userId?: string;
}
