import { Component } from "@angular/core";
import { AppSettings } from "../../../service/app-settings.service";
import { CategoryService } from "../../category/category.service";
import { CategoryPagination } from "../../../models/category/category-pag.model";
import { Category } from "../../../models/category/category.model";
import { concat, last, lastValueFrom } from "rxjs";
import { ToastService } from "../../../service/toast.service";
import { MessageService } from "../../../service/message.service";
import { Product } from "../../../models/product/product.model";
import { Order } from "../../../models/pos_models/order.model";
import { ProductService } from "../../product/product.service";
import { AuthService } from "../../../service/auth.service";
import { RestaurantTable } from "../../../models/restaurant-table/restaurant-table.model";
import {
  CreateSales,
  ProductModifier,
  SalesProduct,
} from "../../../models/sales/create_sales.model";
import { SalesService } from "../sales.service";
import { CustomerService } from "../../customer/customer.service";
import { Customer } from "../../../models/customer/customer.model";
import { Router } from "@angular/router";
import { StockService } from "../../stock.service";
import { Stock } from "../../../models/stock/stock.model";
import { StockProduct } from "../../../models/stock/stock.product";
import { Company } from "../../../models/company/company.model";
import { StorageService } from "../../../service/storage.service";
import { KeyService } from "../../../service/key.service";
import { SalesResponse } from "../../../models/sales/sales_response.model";
import { Menu } from "../../../models/menu/menu";
import { Extra } from "../../../models/menu/extras";
import { Extra as ex } from "../../../models/sales/create_sales.model";
import {
  ModifierOption,
  Option,
  OptionData,
} from "../../../models/pos_models/options";
import { ListOfTax } from "../../../models/tax/tax_list.model";
import { AllTaxService } from "../../tax/tax.service";
declare var bootstrap: any;

@Component({
  selector: "pos-customer-order",
  templateUrl: "./pos-customer-order.html",
  styleUrls: ["./pos-customer-order.css"],
})
export class PosCustomerOrderPage {
  menu: any = {};
  modifierId: string[] = [];
  // order: any = {};
  order: Order[] = [];
  or!: Order;
  option!: Option[];
  orderNo: any = "#0000";
  orderHistory: any = {};
  tableNo: any = "0";
  modal: any = "";
  // modalData!: Product;
  modalData!: Menu;
  // modalDataProduct!: Product;
  modalDataProduct!: Menu;
  modalQuantity: any = "";
  modalSelectedSize: ModifierOption[] = [];
  modalSelectedAddon: any = [];
  mobileSidebarToggled: boolean = false;

  //category
  categories?: Category[];
  products?: Product[];
  busy: boolean = true;
  catImageUrl!: string;
  prodImageUrl!: string;
  waitorId!: string;
  restaurantTable!: RestaurantTable;
  companyId!: string;
  storeId!: string;
  model: CreateSales = new CreateSales();
  productsToSale: SalesProduct[] = [];
  productToSale!: SalesProduct;
  productModifiers!: ProductModifier;
  customers?: Customer[];
  selectedCustomerId: string = "";
  description: string = "";
  stocks?: Stock[];
  productStock?: StockProduct[] = [];
  // filterProduct?: StockProduct[] = [];
  filterProduct?: Menu[] = [];
  //company?: Company;
  salesResponse?: any;
  showReceipt = false;
  // currentDate = new Date();
  // username = "";
  storedUserType!: string;
  resturantMenu?: Menu[] = [];
  rMenu?: Menu[] = [];
  existingProductsInCart: string[] = [];
  selectedAddon?: ex[] = [];
  addons?: Extra[];
  claims: any;
  taxs!: ListOfTax[];
  page = 1;
  pageSize = 10;
  pages: number[] = [];

  constructor(
    private appSettings: AppSettings,
    private categoryService: CategoryService,
    private toastService: ToastService,
    private messageService: MessageService,
    private productService: ProductService,
    private authService: AuthService,
    private salesService: SalesService,
    private customerService: CustomerService,
    private router: Router,
    private stockService: StockService,
    private storageService: StorageService,
    private keyService: KeyService,
    private taxServices: AllTaxService
  ) {}

  async makeCallBasedOnUserType() {
    try {
      if (this.storedUserType == "POS Owner") {
        this.companyId = this.authService.getSelectedCompanyId;
        this.storeId = this.authService.getSelectedStoreId;
      }

      if (this.storedUserType == "Company Admin") {
        // Get companies by company ID
        this.companyId = this.authService.getCompanyId;
        this.storeId = this.authService.getSelectedStoreId;
      }

      if (this.storedUserType == "Company User") {
        this.companyId = this.authService.getCompanyId;
        this.storeId = this.authService.getStoreId;
      }
    } catch (error) {
      this.toastService.error(this.messageService.serverError);
    } finally {
      this.busy = false;
    }
  }

  ngOnInit() {
    this.claims = this.storageService.getData(this.keyService.CLAIMS_KEY);
    this.appSettings.appHeaderNone = true;
    this.appSettings.appSidebarNone = true;
    this.appSettings.appContentClass = "p-1 ps-xl-4 pe-xl-4 pt-xl-3 pb-xl-3";
    this.appSettings.appContentFullHeight = true;
    //added by habex
    this.storedUserType = this.storageService.getData(
      this.keyService.USERTYPE_NAME
    );
    this.makeCallBasedOnUserType();
    // this.companyId = this.authService.getCompanyId;

    //this.company = this.storageService.getData(this.keyService.COMPANYOBJECT_KEY);
    //this.username = this.storageService.getData(this.keyService.USER_NAME_KEY);
    this.waitorId = this.authService.getWaitorId;
    this.restaurantTable = this.authService.getRestaurantTable;
    // this.storeId = this.authService.getStoreId;

    this.catImageUrl = this.categoryService.getCategoryImage();
    this.prodImageUrl = this.salesService.getMenuImage();
    this.getCategoriesByCompany(this.companyId);
    // this.getProductByCompany(this.companyId);
    // this.getStockByStoreId();
    this.getRestaurantMenu();
    this.getCustomerByCompany();
    this.getRestaurantExtra();
    this.getTaxesByCompanyId(this.companyId);

    // this.http.get<DataResponse>('assets/data/pos-customer-order/data.json', { responseType: 'json' }).subscribe((response: DataResponse) => {
    // 	this.menu = response;
    // 	// this.order = response.order;
    // 	this.orderNo = response.orderNo;
    // 	this.orderHistory = response.orderHistory;
    // 	this.tableNo = response.tableNo;
    // });
  }

  ngOnDestroy() {
    this.appSettings.appHeaderNone = false;
    this.appSettings.appSidebarNone = false;
    this.appSettings.appContentClass = "";
    this.appSettings.appContentFullHeight = false;
  }

  filterBasedOnCategory(categoryName: string) {
    if (this.resturantMenu == null) {
      return;
    }
    this.busy = true;

    // this.filterProduct = [];

    // for (let product of this.stocks!) {
    // 	product.products.map((sp) => this.filterProduct?.push(sp));
    // }

    // this.productStock = this.filterProduct?.
    // 	filter((sp) => sp.categoryId.name === categoryName);

    this.rMenu = this.resturantMenu.filter((p) => p.category === categoryName);

    this.busy = false;
  }

  getTaxesByCompanyId(companyId: string) {
    this.busy = true;
    return lastValueFrom(
      this.taxServices.getTaxByCompanyId(companyId, this.page, this.pageSize)
    )
      .then(
        (result) => {
          if (this.taxs?.length === 0) {
            this.taxs = result.data;
            this.pages = Array.from(
              { length: result.pages },
              (_, index) => index + 1
            );
          } else {
            this.taxs = [];
            this.taxs = result.data;
            this.pages = Array.from(
              { length: result.pages },
              (_, index) => index + 1
            );
          }
        },
        (reject) => {
          this.toastService.error("No Tax Found");
        }
      )
      .catch((error) => {
        this.toastService.error(this.messageService.serverError);
      })
      .finally(() => {
        this.busy = false;
      });
  }

  getStockByStoreId() {
    this.busy = true;
    return lastValueFrom(this.stockService.getStock(1, 100, this.storeId))
      .then(
        (result) => {
          this.stocks = result.data;

          for (let product of this.stocks!) {
            product.products.map((sp) => this.productStock?.push(sp));
          }
        },
        (reject) => {
          this.toastService.error(this.messageService.serverError);
        }
      )
      .catch((error) => {
        this.toastService.error(this.messageService.serverError);
      })
      .finally(() => {
        this.busy = false;
      });
  }

  getRestaurantMenu() {
    this.busy = true;
    return lastValueFrom(
      this.salesService.getMenuByStore(this.companyId, this.storeId, 1, 100)
    )
      .then(
        (result) => {
          this.resturantMenu = result.data;
          this.rMenu = result.data;
        },
        (reject) => {
          // this.toastService.error(this.messageService.serverError);
        }
      )
      .catch((error) => {
        this.toastService.error(this.messageService.serverError);
      })
      .finally(() => {
        this.busy = false;
      });
  }

  getRestaurantExtra() {
    this.busy = true;
    return lastValueFrom(
      this.salesService.getExtrasByStore(this.companyId, this.storeId, 1, 100)
    )
      .then(
        (result) => {
          this.addons = result.data;
        },
        (reject) => {
          // this.toastService.error(this.messageService.serverError);
        }
      )
      .catch((error) => {
        this.toastService.error(this.messageService.serverError);
      })
      .finally(() => {
        this.busy = false;
      });
  }

  onCustomerSelected(event: any): void {
    this.selectedCustomerId = event.target.value;
  }

  // Inside your component class
  onDescriptionInput(event: Event): void {
    this.description = (event.target as HTMLInputElement).value;
  }

  getCustomerByCompany() {
    this.busy = true;
    return lastValueFrom(
      this.customerService.getCustomerByCompany(1, 50, this.companyId)
    )
      .then(
        (result) => {
          this.customers = result.data;
        },
        (reject) => {
          this.toastService.error(this.messageService.serverError);
        }
      )
      .catch((error) => {
        this.toastService.error(this.messageService.serverError);
      })
      .finally(() => {
        this.busy = false;
      });
  }

  getCategoriesByCompany(companyId: string) {
    this.busy = true;
    return lastValueFrom(
      this.categoryService.getCategoriesByCompany(1, 100, companyId)
    )
      .then(
        (result) => {
          this.categories = result.data;
        },
        (reject) => {
          this.toastService.error(this.messageService.serverError);
        }
      )
      .catch((error) => {
        this.toastService.error(this.messageService.serverError);
      })
      .finally(() => {
        this.busy = false;
      });
  }

  getProductByCompany(companyId: string) {
    this.busy = true;
    return lastValueFrom(
      this.productService.getProductsByCompany(1, 25, companyId)
    )
      .then(
        (result) => {
          this.products = result.data;
        },
        (reject) => {
          this.toastService.error(this.messageService.serverError);
        }
      )
      .catch((error) => {
        this.toastService.error(this.messageService.serverError);
      })
      .finally(() => {
        this.busy = false;
      });
  }

  showType(event: Event, type: string) {
    event.preventDefault();

    for (var i = 0; i < this.menu.category.length; i++) {
      if (this.menu.category[i].type == type) {
        this.menu.category[i].active = true;
      } else {
        this.menu.category[i].active = false;
      }
    }
    for (var i = 0; i < this.menu.food.length; i++) {
      if (this.menu.food[i].type == type || type == "all") {
        this.menu.food[i].hide = false;
      } else {
        this.menu.food[i].hide = true;
      }
    }
  }

  showFoodModal(event: MouseEvent, food: Menu) {
    event.preventDefault();
    this.option = [];
    this.modalSelectedSize = [];
    this.modifierId = [];

    this.modalDataProduct = food;

    this.modalData = this.modalDataProduct;

    this.modalData.modifiers?.map((e) => {
      let exists = this.option.find((o) => o.type === e.type);

      if (exists != undefined) {
        let data = new OptionData();
        data.name = e.name;
        data.price = e.price;
        data.id = e.id;
        exists.data.push(data);
      } else {
        let op = new Option();
        op.type = e.type;
        let data = new OptionData();
        data.name = e.name;
        data.price = e.price;
        data.id = e.id;

        op.data.push(data);
        this.option.push(op);
      }
    });

    this.modalQuantity = 1;

    const modalPosItem = document.getElementById("modalPosItem");
    if (modalPosItem) {
      this.modal = new bootstrap.Modal(modalPosItem);
      this.modal.show();
    }
  }

  showExtra(event: MouseEvent) {
    event.preventDefault();

    const modalPosItem = document.getElementById("productModal");
    if (modalPosItem) {
      this.modal = new bootstrap.Modal(modalPosItem);
      this.modal.show();
    }
  }

  deductQty(event: MouseEvent, id: string) {
    event.preventDefault();
    if (this.order?.length! > 0) {
      for (var i = 0; i < this.order.length; i++) {
        if (this.order[i].id == id) {
          var newQty = this.order[i].quantity - 1;

          if (newQty < 1) {
            newQty = 1;
          }
          this.order[i].quantity = newQty;
        }
      }
    }
  }

  addQty(event: MouseEvent, id: string) {
    event.preventDefault();

    if (this.order?.length! > 0) {
      for (var i = 0; i < this.order.length; i++) {
        if (this.order[i].id == id) {
          // if (this.order[i].quantity == this.modalDataProduct.quantityInStock) {
          // 	this.toastService.error(`The quantity in stock is ${this.modalDataProduct.quantityInStock}`);
          // 	return;
          // }
          var newQty = this.order[i].quantity + 1;

          this.order[i].quantity = newQty;
        }
      }
    }
  }

  addToCart(event: MouseEvent) {
    event.preventDefault();
    this.modal.hide();
    var options: any[] = [];
    var extraPrice = 0;
    if (this.modalSelectedSize.length > 0) {
      this.modalSelectedSize.map((e) => {
        var option = {
          key: e.type,
          value: e.name,
        };
        options.push(option);
      });

      if (this.modalData.modifiers) {
        this.modalSelectedSize.map((m) => {
          let modifier = this.modalData.modifiers?.find(
            (f) => f.name == m.name
          );
          if (modifier) {
            extraPrice += modifier.price;
          }
        });
      }
    }

    //no where for addon
    // if (this.modalSelectedAddon) {
    // 	for (let addon in this.modalSelectedAddon) {
    // 		var option2 = {
    // 			"key": "addon",
    // 			"value": addon
    // 		};
    // 		options.push(option2);

    // 		if (this.modalData.options && this.modalData.options.addon) {
    // 			for (var i = 0; i < this.modalData.options.addon.length; i++) {
    // 				if (this.modalData.options.addon[i].text == addon) {
    // 					extraPrice += parseFloat(this.modalData.options.addon[i].price);
    // 				}
    // 			}
    // 		}
    // 	}
    // }

    // var finalPrice = parseFloat(this.modalData.price) + extraPrice;

    // this.order.push({
    // 	"id": (this.order.length + 1),
    // 	"image": this.modalData.image,
    // 	"title": this.modalData.title,
    // 	"price": finalPrice,
    // 	"quantity": this.modalQuantity,
    // 	"options": options
    // });

    // if (this.existingProductsInCart.includes(this.modalData.id)) {
    // 	var existingProduct = this.productsToSale.find((p) => p.menuId === this.modalData.id);
    // 	this.productModifiers = new ProductModifier();
    // 	this.productModifiers.productModifierId = this.modifierId;
    // 	existingProduct!.quantity += this.modalQuantity;
    // 	existingProduct?.productModifiers?.push(this.productModifiers);

    // 	var existingOrder = this.order.find((p) => p.title === this.modalData.name);
    // 	existingOrder!.quantity += this.modalQuantity;
    // 	if (this.modalSelectedSize) {
    // 		existingOrder!.options?.push({
    // 			"key": "size",
    // 			"value": this.modalSelectedSize,
    // 			"quantity": "qnty",
    // 			"qnty": this.modalQuantity,
    // 		});
    // 	}

    // } else {

    this.or = new Order();
    this.or.id = (this.order.length + 1).toString();
    this.or.image = this.modalData.avatar;
    this.or.title = this.modalData.name;
    this.or.price = (this.modalData.price + extraPrice).toString();
    this.or.options = options;
    this.or.quantity = this.modalQuantity;

    this.productToSale = new SalesProduct();
    this.productToSale.menuId = this.modalData.id;
    this.productToSale.quantity = this.modalQuantity;
    if (this.modalSelectedSize.length > 0) {
      this.modifierId.map((pm) => {
        this.productModifiers = new ProductModifier();
        this.productModifiers.productModifierId = pm;
        this.productToSale.productModifiers?.push(this.productModifiers);
      });
    }
    // if (this.modalSelectedSize !== "") {
    // }

    this.order.push(this.or);
    this.productsToSale.push(this.productToSale);
  }

  addModalQty(event: MouseEvent) {
    event.preventDefault();

    // if (this.modalQuantity == this.modalDataProduct.quantityInStock) {
    // 	this.toastService.error(`The quantity in stock is ${this.modalDataProduct.quantityInStock}`);
    // 	return;
    // }
    this.modalQuantity = this.modalQuantity + 1;
  }

  deductModalQty(event: MouseEvent) {
    event.preventDefault();

    var newQty = parseInt(this.modalQuantity) - 1;

    if (newQty < 1) {
      newQty = 1;
    }
    this.modalQuantity = newQty;
  }

  toggleConfirmation(event: MouseEvent, id: string, value: boolean): void {
    event.preventDefault();

    for (let i = 0; i < this.order.length; i++) {
      if (this.order[i].id === id) {
        this.order[i].confirmation = value;
      }
    }
  }

  removeOrder(event: MouseEvent, id: string): void {
    event.preventDefault();

    if (this.order.length > 0) {
      for (let i = 0; i < this.order.length; i++) {
        if (this.order[i].id === id) {
          this.order.splice(i, 1);
          this.productsToSale.splice(i, 1);
        }
      }
    }
  }

  toggleMobileSidebar(): void {
    this.mobileSidebarToggled = !this.mobileSidebarToggled;
  }

  getOrderTotal(): number {
    return this.order ? this.order.length : 0;
  }

  getOrderHistoryTotal(): number {
    return this.orderHistory ? this.orderHistory.length : 0;
  }

  getSubTotalPrice(): string {
    let value = 0;
    for (let i = 0; i < this.order.length; i++) {
      value += parseFloat(this.order[i].price) * this.order[i].quantity;
    }
    return value.toFixed(2);
  }

  getTaxesPrice() {
    let value = 0;
    for (let i = 0; i < this.order.length; i++) {
      value += parseFloat(this.order[i].price) * this.order[i].quantity;
    }
    let taxsArr = [];
    let taxObj = {
      tax: this.taxs[0],
      amount: ((value * this.taxs[0].rate) / 100).toFixed(2),
    };
    taxsArr.push(taxObj);
    for (let i = 1; i < this.taxs.length; i++) {
      taxObj = {
        tax: this.taxs[i],
        amount: ((value * this.taxs[i].rate) / 100).toFixed(2),
      };
      taxsArr.push(taxObj);
    }

    return taxsArr;
  }

  getTotalPrice(): string {
    let value = 0;
    for (let i = 0; i < this.order.length; i++) {
      value += parseFloat(this.order[i].price) * this.order[i].quantity;
    }
    let sum = value;
    for (let i = 0; i < this.taxs.length; i++) {
      sum += (value * this.taxs[i].rate) / 100;
    }
    return sum.toFixed(2);
  }

  createSale() {
    if (this.productsToSale.length < 1) {
      this.toastService.error("Select the products");
      return;
    }

    if (this.selectedCustomerId !== "") {
      this.busy = true;
      const currentTimestamp: number = Date.now();
      const currentDate: Date = new Date(currentTimestamp);

      this.model.createdBy = this.waitorId;
      this.model.companyId = this.companyId;
      this.model.customerId = this.selectedCustomerId;
      this.model.actionType = "credit";
      this.model.storeId = this.storeId;
      this.model.discount = 0.0;
      this.model.restaurantTable = this.restaurantTable.id;
      this.model.orderDate = currentDate.toISOString();
      this.model.description = "";
      this.model.menu = this.productsToSale;
      this.model.extras = this.selectedAddon;

      this.sales(this.model);
    } else {
      this.toastService.error("Select the customer");
    }
  }

  goBack() {
    this.router.navigate(["/pos/select-user"]);
  }

  sales(model: CreateSales) {
    return lastValueFrom(this.salesService.resturantOrder(model))
      .then(
        (result: any) => {
          this.salesResponse = result;
          this.showReceipt = true;
          this.toastService.success(this.messageService.operationSuccesful);
          this.authService.deleteRestaurantTable();
          this.authService.deleteWaitorId();
          this.goBack();
        },
        (reject) => {
          this.toastService.error(this.messageService.serverError);
        }
      )
      .catch((error) => {
        this.toastService.error(this.messageService.serverError);
      })
      .finally(() => {
        this.busy = false;
      });
  }

  onSaveChanges(id: string) {
    if (this.selectedAddon!.length > 0) {
      var existingExtra = this.selectedAddon?.find((p) => p.extraId === id);
      if (existingExtra !== undefined) {
        var index = this.selectedAddon!.findIndex((x) => x.extraId === id);
        this.selectedAddon?.splice(index, 1);
      } else {
        var extra = new ex();
        extra.extraId = id;
        this.selectedAddon?.push(extra);
      }
    } else {
      var extra = new ex();
      extra.extraId = id;
      this.selectedAddon?.push(extra);
    }
  }

  getModiferId(id: string, name: string, type: string) {
    let m = new ModifierOption();
    m.name = name;
    m.type = type;

    let exists = this.modalSelectedSize.find((pm) => pm.type === type);

    if (exists !== undefined) {
      let index = this.modalSelectedSize.findIndex((pm) => pm.type === type);
      this.modalSelectedSize.splice(index, 1);
      let i = this.modifierId.indexOf(id);
      this.modifierId.splice(i, 1);
      this.modalSelectedSize.push(m);
      this.modifierId.push(id);
    } else {
      this.modifierId.push(id);
      this.modalSelectedSize.push(m);
    }
  }

  capitalize(text: string): string {
    var cap = text
      .split("")
      .map((s) => s.substring(0, 1).toUpperCase())
      .join("");
    return cap + text.substring(1);
  }
}
