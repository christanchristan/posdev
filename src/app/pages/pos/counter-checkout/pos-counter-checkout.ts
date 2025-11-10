import { Component } from "@angular/core";
import { HttpClient } from "@angular/common/http";
import { AppSettings } from "../../../service/app-settings.service";
import { MessageService } from "../../../service/message.service";
import { ToastService } from "../../../service/toast.service";
import { CounterSalesResponse } from "../../../models/sales/sales_counter.model";
import {
  Orders,
  POSCounter,
} from "../../../models/pos_models/pos_counter.model";
import { SalesService } from "../sales.service";
import { firstValueFrom, lastValueFrom } from "rxjs";
import { ProductService } from "../../product/product.service";
import { Create } from "../../../models/create.model";
import { AuthService } from "../../../service/auth.service";
import { RestaurantTableService } from "../../restaurant-table/restaurant-table.service";
import { RestaurantTable } from "../../../models/restaurant-table/restaurant-table.model";
import { SearchResult } from "../../../interfaces/search-result";
import { SalesResponse } from "../../../models/sales/sales_response.model";
import { StorageService } from "../../../service/storage.service";
import { KeyService } from "../../../service/key.service";
import { Company } from "../../../models/company/company.model";
import { StoreService } from "../../store/store.service";
import { ViewCompanyService } from "../../company/view-company/view_company.service";
import { ResturantOrder } from "../../../models/resturant/resturantOrder.model";

@Component({
  selector: "pos-counter-checkout",
  templateUrl: "./pos-counter-checkout.html",
})
export class PosCounterCheckoutPage {
  // tables: any = '';
  selectedTable: any = "";
  mobileSidebarToggled: boolean = false;
  counterSales?: ResturantOrder[];
  tables?: POSCounter[] = [];
  tb!: POSCounter;
  order!: Orders;
  addOn!: Orders;
  busy: boolean = true;
  prodImageUrl!: string;
  create: Create = new Create();
  userId!: string;
  restaurantTable!: RestaurantTable[];
  companyId!: string;
  showReceipt = false;
  salesResponse?: ResturantOrder;
  currentDate = new Date();
  username = "";
  filteredStores: any[] = [];
  companies?: Company[];
  page = 1;
  pageSize = 10;
  pages: number[] = [];
  storedUserType!: string;
  storeId!: string;
  claims: any;

  constructor(
    private appSettings: AppSettings,
    private messageService: MessageService,
    private salesService: SalesService,
    private productService: ProductService,
    private restaurantTableService: RestaurantTableService,
    private authService: AuthService,
    private toastService: ToastService,
    private storageService: StorageService,
    private keyService: KeyService,
    private storeService: StoreService,
    private viewCompanyService: ViewCompanyService
  ) {}

  ngOnInit() {
    this.claims = this.storageService.getData(this.keyService.CLAIMS_KEY);
    this.appSettings.appHeaderNone = true;
    this.appSettings.appSidebarNone = true;
    this.username = this.storageService.getData(this.keyService.USER_NAME_KEY);
    this.appSettings.appContentClass = "p-1 ps-xl-4 pe-xl-4 pt-xl-3 pb-xl-3";
    this.appSettings.appContentFullHeight = true;
    this.userId = this.authService.getUserId;
    this.prodImageUrl = this.salesService.getMenuImage();
    this.companyId = this.authService.getCompanyId;
    // this.get();
    this.storeId = this.authService.getStoreId;
    this.storedUserType = this.storageService.getData(
      this.keyService.USERTYPE_NAME
    );
    // this.getSaleCounter();
    this.makeCallBasedOnUserType();

    // this.populateCounter();

    // this.http.get('assets/data/pos-counter-checkout/data.json', { responseType: 'json' }).subscribe((response) => {
    // 	this.tables = response;
    // });
  }

  ngOnDestroy() {
    this.appSettings.appHeaderNone = false;
    this.appSettings.appSidebarNone = false;
    this.appSettings.appContentClass = "";
    this.appSettings.appContentFullHeight = false;
  }

  getSaleCounter() {
    this.counterSales = [];
    this.tables = [];
    this.selectedTable = [];
    this.busy = true;
    return lastValueFrom(
      this.salesService.getOrderByStoreForCounter(1, 100, 0, this.storeId)
    )
      .then(
        (result) => {
          if (result.data?.length! > 0) {
            this.counterSales = result.data;
            this.populateCounter();
          } else {
            this.tables = [];
            this.counterSales = [];
          }
        },
        (reject) => {
          this.counterSales = [];
          this.tables = [];
          this.selectedTable = [];
        }
      )
      .catch((error) => {
        this.toastService.error(`${this.messageService.serverError}sales`);
      })
      .finally(() => {
        this.busy = false;
      });
  }

  completePayment(orderId: string) {
    this.busy = true;
    this.create.createdBy = this.userId;
    return lastValueFrom(
      this.salesService.completePayment(orderId, this.create)
    )
      .then(
        (result) => {
          this.toastService.success(this.messageService.operationSuccesful);
          this.showReceipt = false;
          this.getSaleCounter();
        },
        (reject) => {
          this.toastService.error(reject);
        }
      )
      .catch((error) => {
        this.toastService.error(this.messageService.serverError);
      })
      .finally(() => {
        this.busy = false;
      });
  }

  public getRestaurantTables(): Promise<any> {
    this.busy = true;
    return firstValueFrom(
      this.restaurantTableService.getRestaurantTablesByCompany(
        1,
        200,
        this.companyId
      )
    );
  }

  get() {
    this.busy = true;
    this.getRestaurantTables()
      .then(
        (result: SearchResult) => {
          if (this.restaurantTable?.length === 0) {
            this.restaurantTable = result.data.sort();
            // this.tables = .filter((table) => table.status === 0);
            // this.pages = Array.from({ length: result.pages }, (_, index) => index + 1);
            this.getSaleCounter();
          } else {
            this.restaurantTable = [];
            this.restaurantTable = result.data;
            // this.tables = this.tables.filter((table) => table.status === 0);

            // this.pages = Array.from({ length: result.pages }, (_, index) => index + 1);
            this.getSaleCounter();
          }
        },
        (reject) => {
          this.toastService.error(`${this.messageService.serverError}get`);
        }
      )
      .catch((error) => {
        this.toastService.error(`${this.messageService.serverError}get`);
      })
      .finally(() => {
        this.busy = false;
      });
  }

  checkTime(i: any) {
    if (i < 10) {
      i = "0" + i;
    }
    return i;
  }

  getTime() {
    var today = new Date();
    var h = today.getHours();
    var m = today.getMinutes();
    var s = today.getSeconds();
    var a;
    m = this.checkTime(m);
    s = this.checkTime(s);
    a = h > 11 ? "pm" : "am";
    h = h > 12 ? h - 12 : h;

    setTimeout(() => this.getTime(), 500);

    return h + ":" + m + a;
  }

  getTotalPrice(orders: any) {
    var total = 0;
    for (var i = 0; i < orders.length; i++) {
      total += parseFloat(orders[i].totalPrice);
    }
    return total.toFixed(2);
  }

  toggleTable(event: MouseEvent, table: POSCounter) {
    this.busy = true;
    event.preventDefault();

    this.toggleMobileSidebar();

    if (table.selected) {
      this.selectedTable = "";

      for (var i = 0; i < this.tables!.length; i++) {
        this.tables![i].selected = false;
      }
      this.showReceipt = false;
      this.busy = false;
    } else {
      this.selectedTable = table;
      lastValueFrom(
        this.salesService.getOrderByOrderCode(this.selectedTable.orderNo)
      )
        .then(
          (result: ResturantOrder) => {
            this.salesResponse = result;
            this.showReceipt = true;
            //this.goBack();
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

      for (var i = 0; i < this.tables!.length; i++) {
        this.tables![i].selected =
          this.tables![i].id == table.id ? true : false;
      }
    }
  }

  getPrice(orders: any, type: any) {
    var price = 0;

    if (orders) {
      for (var i = 0; i < orders.length; i++) {
        if (type == "subtotal") {
          price += parseFloat(orders[i].totalPrice);
        } else if (type == "taxes") {
          price += parseFloat(orders[i].totalPrice) * 0.15;
        } else if (type == "total") {
          price += parseFloat(orders[i].totalPrice);
          price += parseFloat(orders[i].totalPrice) * 0.15;
        }
      }
    }

    return price.toFixed(2);
  }

  toggleMobileSidebar() {
    this.mobileSidebarToggled = !this.mobileSidebarToggled;

    if (!this.mobileSidebarToggled) {
      this.selectedTable = "";

      for (var i = 0; i < this.tables!.length; i++) {
        this.tables![i].selected = false;
      }
    }
  }

  formatDifferenceInMinutes(isoDateString: string): string {
    const startDate = new Date(isoDateString);
    const endDate = new Date(); // Current date and time
    const differenceInMilliseconds = endDate.getTime() - startDate.getTime();
    const differenceInMinutes = Math.floor(
      differenceInMilliseconds / (1000 * 60)
    );

    const days = Math.floor(differenceInMinutes / (60 * 24));
    const hours = Math.floor((differenceInMinutes % (60 * 24)) / 60);
    const minutes = differenceInMinutes % 60;

    if (days > 0) {
      return `${days} day${days > 1 ? "s" : ""} ${String(hours).padStart(
        2,
        "0"
      )}:${String(minutes).padStart(2, "0")}`;
    } else {
      return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(
        2,
        "0"
      )}`;
    }
  }

  populateCounter() {
    if (this.counterSales?.length! > 0) {
      for (let [index, counter] of this.counterSales!.entries()) {
        this.tb = new POSCounter();
        this.tb.id = index + 1;
        this.tb.orderId = counter.id;
        this.tb.tableNo = counter.restaurantTable;
        this.tb.totalAmount = counter.totalAmount.toString();
        this.tb.subTotal = counter.totalBeforeTaxAndDiscount.toString();
        this.tb.totalTax = counter.totalTax.toString();
        this.tb.taxBreakDown = counter.taxBreakDown;

        if (counter.paymentStatus === 0) {
          this.tb.status = "Unpaid";
        }
        if (counter.paymentStatus === 1) {
          this.tb.status = "Paid";
        }
        this.tb.orderNo = counter.salesCode;
        this.tb.totalTime = this.formatDifferenceInMinutes(counter.orderDate);
        for (let counterProduct of counter.menu) {
          this.order = new Orders();
          this.order.image = counterProduct.avatar!.toString();
          this.order.price = counterProduct.priceWithModifiers.toString();
          this.order.totalPrice = counter.totalAmount.toString();
          this.order.quantity = counterProduct.quantity;
          this.order.title = counterProduct.name!.toString();
          counterProduct.productModifiers.map((pm) =>
            this.order.options.push(pm.name)
          );
          this.tb.orders?.push(this.order);
        }

        if (counter.extras.length > 0) {
          this.addOn = new Orders();
          let price = 0;
          for (let extra of counter.extras) {
            price += extra.price;
            this.addOn.price = price.toString();
            this.addOn.title = "Extra";
            this.addOn.quantity = 1; //to be changed

            this.addOn.options.push(extra.name);
            this.addOn.totalPrice = this.addOn.price;
          }
          this.tb.orders?.push(this.addOn);
        }

        this.tables?.push(this.tb);
      }
    }
  }

  getStoresByCompanyId(companyId: string) {
    this.busy = true;
    return lastValueFrom(
      this.storeService.getStoresByCompanyId(
        companyId,
        this.page,
        this.pageSize
      )
    )
      .then(
        (result) => {
          this.filteredStores = result.data;
        },
        (error) => {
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

  getAllCompanies() {
    return lastValueFrom(
      this.viewCompanyService.getCompanyByPagination(this.page, this.pageSize)
    )
      .then(
        (result) => {
          if (this.companies?.length === 0) {
            this.companies = result.data;
            this.pages = Array.from(
              { length: result.pages },
              (_, index) => index + 1
            );
          } else {
            this.companies = [];
            this.companies = result.data;
            this.pages = Array.from(
              { length: result.pages },
              (_, index) => index + 1
            );
          }
        },
        (reject) => {}
      )
      .catch((error) => {
        this.toastService.error(this.messageService.serverError);
      })
      .finally(() => {
        this.busy = false;
      });
  }

  onCompanyChange(event: any) {
    this.companyId = event.target.value;
    this.counterSales = [];
    this.tables = [];
    this.selectedTable = [];
    this.filteredStores = [];
    this.getStoresByCompanyId(this.companyId);
  }

  onStoreChange(event: any) {
    this.storeId = event.target.value;
    this.counterSales = [];
    this.tables = [];
    this.selectedTable = [];
    // if (storeId) {
    this.getSaleCounter();
    // }
  }

  async makeCallBasedOnUserType() {
    try {
      if (this.storedUserType == "POS Owner") {
        await this.getAllCompanies();
      }

      if (this.storedUserType == "Company Admin") {
        // Get companies by company ID
        await this.getStoresByCompanyId(this.companyId);
      }

      if (this.storedUserType == "Company User") {
        this.storeId = this.authService.getStoreId;

        this.getSaleCounter();
      }
    } catch (error) {
      this.toastService.error(this.messageService.serverError);
    } finally {
      this.busy = false;
    }
  }

  changeToFixed(text: string) {
    return parseFloat(text).toFixed(2);
  }
}
