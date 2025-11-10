import { Component } from "@angular/core";
import { HttpClient } from "@angular/common/http";
import { AppSettings } from "../../../service/app-settings.service";
import { SalesService } from "../sales.service";
import { lastValueFrom } from "rxjs";
import { MessageService } from "../../../service/message.service";
import { ToastService } from "../../../service/toast.service";
import { SalesResponse } from "../../../models/sales/sales_response.model";
import { RestaurantTableService } from "../../restaurant-table/restaurant-table.service";
import {
  KitchenOrder,
  KitchenOrderProduct,
} from "../../../models/pos_models/kitchen_Order.model";
import { ProductService } from "../../product/product.service";
import { Create } from "../../../models/create.model";
import { AuthService } from "../../../service/auth.service";
import { Company } from "../../../models/company/company.model";
import { ViewCompanyService } from "../../company/view-company/view_company.service";
import { StoreService } from "../../store/store.service";
import { KeyService } from "../../../service/key.service";
import { StorageService } from "../../../service/storage.service";
import { ResturantOrder } from "../../../models/resturant/resturantOrder.model";

@Component({
  selector: "pos-kitchen-order",
  templateUrl: "./pos-kitchen-order.html",
})
export class PosKitchenOrderPage {
  order: any;
  salesOrder?: ResturantOrder[];
  kitchenOrder?: KitchenOrder[] = [];
  ko!: KitchenOrder;
  kop!: KitchenOrderProduct;
  prodImageUrl!: string;
  busy: boolean = true;
  orderType: string = "Offline";
  orderStatus: string = "";
  create: Create = new Create();
  userId!: string;
  from: string = "";
  to: string = this.salesService.getCurrentDate();
  salesCode: string = "";
  companyId!: string;
  filteredStores: any[] = [];
  companies?: Company[];
  storedUserType!: string;
  storeId!: string;
  pages: number[] = [];
  page = 1;
  pageSize = 10;
  claims: any;

  constructor(
    private appSettings: AppSettings,
    private http: HttpClient,
    private salesService: SalesService,
    private toastService: ToastService,
    private messageService: MessageService,
    private restaurantTableService: RestaurantTableService,
    private productService: ProductService,
    private authService: AuthService,
    private viewCompanyService: ViewCompanyService,
    private storeService: StoreService,
    private storageService: StorageService,
    private keyService: KeyService
  ) {}

  ontoDateSelected(event: any): void {
    // 'event.target.value' contains the selected date in the format 'yyyy-mm-dd'
    this.to = event.target.value;
    this.getOrdersByStore();

    // You can perform further actions with the selected date
  }

  onfromDateSelected(event: any): void {
    // 'event.target.value' contains the selected date in the format 'yyyy-mm-dd'
    this.from = event.target.value;
    this.getOrdersByStore();
    // You can perform further actions with the selected date
  }

  startOrder(orderId: string) {
    this.busy = true;
    this.create.createdBy = this.userId;
    return lastValueFrom(this.salesService.startOrder(orderId, this.create))
      .then(
        (result) => {
          //        this.getOrderByCompanyFilter();
          this.getOrdersByStore();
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

  completeOrder(orderId: string) {
    this.busy = true;
    this.create.createdBy = this.userId;
    return lastValueFrom(this.salesService.completeOrder(orderId, this.create))
      .then(
        (result) => {
          //this.getOrderByCompanyFilter();
          this.getOrdersByStore();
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

  CancelOrder(orderId: string) {
    this.busy = true;
    this.create.createdBy = this.userId;
    return lastValueFrom(this.salesService.cancelOrder(orderId, this.create))
      .then(
        (result) => {
          // this.getOrderByCompanyFilter();
          this.getOrdersByStore();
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

  getTotalCompletedItems(items: any) {
    var count = 0;
    for (var i = 0; i < items.length; i++) {
      if (items[i].status == "Completed") {
        count++;
      }
    }
    return count;
  }

  setItemStatus(event: MouseEvent, item: any, status: any) {
    event.preventDefault();

    if (confirm("Confirm set this order to " + status + "?") === true) {
      item.status = status;
    }
  }

  onOrderTypeFilter(event: any) {
    this.orderType = event.target.value;
    this.getOrderByCompanyFilter();
  }

  onOrderStatusFilter(event: any) {
    this.orderStatus = event.target.value;
    this.getOrderByCompanyFilter();
  }

  getOrderByCompanyFilter() {
    this.busy = true;
    return lastValueFrom(
      this.salesService.getOrderByStoreFilter(
        1,
        100,
        this.orderType,
        this.orderStatus,
        this.storeId
      )
    )
      .then(
        (result) => {
          if (result.data?.length! > 0) {
            this.salesOrder = result.data;
            this.salesOrder?.reverse();
            this.kitchenOrder = [];

            this.populateKitchenOrder();
          } else {
            this.salesOrder = [];
          }
        },
        (reject) => {
          // this.toastService.error(this.messageService.serverError);
          this.kitchenOrder = [];
        }
      )
      .catch((error) => {
        this.toastService.error(this.messageService.serverError);
      })
      .finally(() => {
        this.busy = false;
      });
  }

  getOrdersByStore() {
    this.busy = true;
    return lastValueFrom(
      this.salesService.getOrderByStore(
        1,
        100,
        this.from,
        this.to,
        this.salesCode,
        this.storeId
      )
    )
      .then(
        (result) => {
          if (result.data?.length! > 0) {
            this.salesOrder = result.data;
            this.salesOrder?.reverse();
            this.kitchenOrder = [];

            this.populateKitchenOrder();
          } else {
            this.salesOrder = [];
          }
        },
        (reject) => {
          // this.toastService.error(this.messageService.serverError);
          this.kitchenOrder = [];
        }
      )
      .catch((error) => {
        this.toastService.error(this.messageService.serverError);
      })
      .finally(() => {
        this.busy = false;
      });
  }

  populateKitchenOrder() {
    if (this.salesOrder?.length! > 0) {
      for (let sales of this.salesOrder!) {
        this.ko = new KitchenOrder();
        this.ko.tableNo = sales.restaurantTable;
        this.ko.orderNo = sales.salesCode;
        this.ko.orderType = sales.orderType;
        this.ko.orderTime = sales.orderDate;
        if (sales.orderStatus === 3) {
          this.ko.orderStatus = "Completed";
        }
        if (sales.orderStatus === 2) {
          this.ko.orderStatus = "Cancelled";
        }

        //this.ko.orderStatus = sales.orderStatus === 3 ? 'Completed' : 'not';
        this.ko.status = sales.orderStatus;
        this.ko.orderId = sales.id;
        // this.ko.status = sales.orderStatus;
        this.ko.totalOrderTime =
          sales.minutesTakenToStartPreparation.toString();
        for (let sp of sales.menu) {
          this.kop = new KitchenOrderProduct();
          // this.kop.image = sp.productId.avatar;
          this.kop.image = sp.avatar;
          this.kop.title = sp.name;
          this.kop.quantity = sp.quantity.toString();
          sp.productModifiers.map((pm) => this.kop.note.push(pm.name));
          this.kop.note.push();
          if (sales.orderStatus === 3) {
            this.kop.status = "Completed";
          }
          if (sales.orderStatus === 2) {
            this.kop.status = "Cancelled";
          }
          this.ko.items?.push(this.kop);
        }
        this.kitchenOrder?.push(this.ko);
      }
    }
  }

  //add restaurantTable to model

  getRestaurantTableById(id: string) {
    return lastValueFrom(
      this.restaurantTableService.getRestaurantTablesByTableId(id)
    )
      .then(
        (result) => {},
        (reject) => {
          this.toastService.error(this.messageService.serverError);
        }
      )
      .catch((error) => {
        this.toastService.error(this.messageService.serverError);
      })
      .finally(() => {});
  }

  formatTime(timestamp: string) {
    // const timestamp = "2024-01-22T14:28:22.208Z";
    const date = new Date(timestamp);

    const options: Intl.DateTimeFormatOptions = {
      month: "numeric",
      day: "numeric",
      year: "numeric",
      hour: "numeric",
      minute: "numeric",
      hour12: true,
    };

    return date.toLocaleDateString("en-US", options);
  }

  onCompanyChange(event: any) {
    this.companyId = event.target.value;
    this.filteredStores = [];
    this.kitchenOrder = [];
    this.getStoresByCompanyId(this.companyId);
  }

  onStoreChange(event: any) {
    this.storeId = event.target.value;
    this.salesOrder = [];
    this.kitchenOrder = [];
    this.getOrdersByStore();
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

  async makeCallBasedOnUserType() {
    try {
      if (this.storedUserType == "POS Owner") {
        await this.getAllCompanies();
      }

      if (this.storedUserType == "Company Admin") {
        await this.getStoresByCompanyId(this.companyId);
      }

      if (this.storedUserType == "Company User") {
        this.storeId = this.authService.getStoreId;
        this.companyId = this.authService.getCompanyId;
        this.getOrdersByStore();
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
    this.companyId = this.authService.getCompanyId;
    this.storeId = this.authService.getStoreId;
    this.storedUserType = this.storageService.getData(
      this.keyService.USERTYPE_NAME
    );
    this.userId = this.authService.getUserId;
    this.prodImageUrl = this.salesService.getMenuImage();
    this.makeCallBasedOnUserType();
  }

  ngOnDestroy() {
    this.appSettings.appHeaderNone = false;
    this.appSettings.appSidebarNone = false;
    this.appSettings.appContentClass = "";
    this.appSettings.appContentFullHeight = false;
  }
}
