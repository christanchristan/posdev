export class Order {
    id!: string;
    image?: string;
    title?: string;
    price!: string;
    options?: any[] = [];
    quantity!: number;
    confirmation: boolean = false;
}