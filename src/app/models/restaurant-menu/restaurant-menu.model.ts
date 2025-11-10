export class RestaurantMenu {
  id!: string;
  _id!: string;
  name!: string;
  price!: number;
  isAvailable!: boolean;
  avatar!: string;
  description!: string;
  modifiers!: Modifiers[];
  stores!: { name: string; id: string }[];
  createdOn!: string;
  companyId!: string;
  store!: string;
  category!: string;
  categoryId!: string;
  creator!: string;
  userId?: string;
}

export class Modifiers {
  id!: string;
  name!: string;
  price!: number;
}
