import { RestaurantMenu } from "../restaurant-menu/restaurant-menu.model";

export class RestaurantMenuPagination {
  page!: number;
  pages!: number;
  pageSize!: number;
  rows!: number;
  data?: RestaurantMenu[];
}
