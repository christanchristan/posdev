import { Company } from "../company/company.model";
import { Store } from '../../models/store/store.model';

export class RestaurantTable {
  id!: string;
  name!: string;
  createdOn!: string;
  userId!: string;
  status!: number;
  company!: Company;
  companyId?: string;
  store!: Store;
  storeId?: string;
}
