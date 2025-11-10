import { Creator } from "../creator.model";

export class AccountTypes {
  id!: string;
  name!: string;
  createdOn!: string;
  creator!: Creator;
}