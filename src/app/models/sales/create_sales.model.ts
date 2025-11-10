export class CreateSales {
    reference!: string; // I reatined this ref
    restaurantTable!: string; // I added this
    orderDate!: string; // dateTime
    description!: string;
    discount!: number;
    storeId!: string;
    menu!: SalesProduct[];
    extras?: Extra[];
    orderType: string = "offline";//pass it because the default orderType is Online
    actionType!: string; // credit or debit
    customerId!: string; // WALK-IN CUSTOMER ID
    companyId!: string;
    createdBy!: string;
}


export class SalesProduct {
    menuId!: string;
    quantity!: number;
    productModifiers?: ProductModifier[] = [];
}


export class ProductModifier {
    productModifierId!: string;
}

export class Extra {
    extraId!: string;
}