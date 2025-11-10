import { TaxBreakDown } from "../resturant/taxBreakDown";

export class POSCounter {
    id!: number;
    tableNo!: string;
    // pax!:string;
    // totalPax!:string;
    status!: string;
    orderId!: string;
    totalTime!: string;
    orderNo!: string;
    selected!: boolean;
    totalAmount!: string;
    orders: Orders[] = [];
    totalTax!: string;
    subTotal!: string;
    taxBreakDown!: TaxBreakDown[];
}

export class Orders {
    image!: string;
    title!: string;
    quantity!: number;
    price!: string;
    totalPrice!: string;
    options: string[] = [];
}