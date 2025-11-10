import { Company } from "../company/company.model";
import { Creator } from "../creator.model";

export class Modifier {
  id!: string;
  name!: string;
  createdOn!: string;
  company!: Company;
  creator!: Creator;
  companyId?: string;
  userId?: string;
}
