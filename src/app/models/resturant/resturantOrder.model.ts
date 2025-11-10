import { Company } from "../company/company.model";
import { TaxBreakDown } from "./taxBreakDown";
export class ResturantOrder {
    reference!: string;
    restaurantTable!: string;
    salesCode!: string;
    description!: string;
    storeId!: string;
    transactionId!: string;
    orderDate!: string;
    actionType!: string;
    customerId!: string;
    companyId!: string;
    companyType!: string;
    createdBy!: string;
    createdOn!: string;
    id!: string;
    orderType!: string;
    discount!: number;
    totalTax!: number;
    totalExtras!: number;
    totalPriceWithModifiers!: number;
    totalBeforeTaxAndDiscount!: number;
    totalAmount!: number;
    orderStatus!: number;
    paymentStatus!: number;
    minutesTakenToStartPreparation!: number;
    creator?:string;
    company!:Company;
    menu!: Menu[];
    extras!: Extra[];
    taxBreakDown!:TaxBreakDown[];

}


export class Menu {
    menuId!: string;
    avatar!: string;
    name!: string;
    price!: number;
    priceWithModifiers!: number;
    quantity!: number;
    productModifiers!: ProductModifier[];
    id!: string;
}

export class ProductModifier {
    productModifierId!: string;
    name!: string;
    price!: number;
    type!:string;
    id!: string;
}

export class Extra {
    extraId!: string;
    name!: string;
    price!: number;
    id!: string;
}

