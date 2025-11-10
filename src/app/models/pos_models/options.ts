export class Option {
    type!: string;
    data: OptionData[] = [];

}


export class OptionData {
    name!: string;
    price!: number;
    id!: string;
}



export class ModifierOption {
    name!: string;
    type!: string;
}