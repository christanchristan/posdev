import { Modifier } from "../modifiers/modifiers.model";

export class ProductCreate {
  name!: string;
  reorderLevel?: number;
  price!: number;
  isAvailable!: Boolean;
  avatar!: string;
  description!: string;
  modifiers!: Modifier[];
  unitId!: string;
  companyId!: string;
  userId!: string;
  categoryId!: string;
  storeId!: string;
  stores!: { storeId: string }[];
}
