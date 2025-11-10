import { Modifier } from "../modifiers/modifiers.model";

export class RetaurantMenuCreate {
  name!: string;
  price!: number;
  isAvailable!: Boolean;
  avatar!: string;
  description!: string;
  modifiers!: Modifier[];
  userId!: string;
  categoryId!: string;
  storeId!: string;
}
