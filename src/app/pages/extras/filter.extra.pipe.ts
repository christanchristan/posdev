import { Pipe, PipeTransform } from "@angular/core";

@Pipe({
  name: "customFilterExtras",
})
export class CustomFilterExtrasPipe implements PipeTransform {
  transform(items: any[], searchTerm: string): any[] {
    if (!items || !searchTerm) {
      return items;
    }

    searchTerm = searchTerm.toLowerCase();

    return items.filter((item) => {
      return (
        item.name.toLowerCase().includes(searchTerm) ||
        item.price.toString().toLowerCase().includes(searchTerm) ||
        item.store.toLowerCase().includes(searchTerm) ||
        item.company.toLowerCase().includes(searchTerm)
      );
    });
  }
}
