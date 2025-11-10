import { ModifierReturn } from "../modifiers/modifiers_return";

export class Menu {
    name!: string;
    price!: number;
    isAvailable!: boolean;
    avatar!: string;
    description!: string;
    modifiers?: ModifierReturn[];
    storeId!: string;
    categoryId!: string;
    createdOn!: string;
    id!: string;
    company!: string;
    store!: string;
    category!: string;
    creator!: string;
}