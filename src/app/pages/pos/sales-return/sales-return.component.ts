import { Component } from "@angular/core";
import { AppSettings } from "../../../service/app-settings.service";
import { MessageService } from "../../../service/message.service";
import { ToastService } from "../../../service/toast.service";
import { ProductService } from "../../product/product.service";
import { AuthService } from "../../../service/auth.service";
import { HttpClient } from "@angular/common/http";
import { SalesResponse } from "../../../models/sales/sales_response.model";
import { lastValueFrom } from "rxjs";
import { SalesService } from "../sales.service";
import { CreateSalesReturn } from "../../../models/sales/create_sales_return.model";
import {
  KitchenOrder,
  KitchenOrderProduct,
} from "../../../models/pos_models/kitchen_Order.model";
import { SalesProduct } from "../../../models/sales/create_sales.model";
import { Company } from "../../../models/company/company.model";
import { KeyService } from "../../../service/key.service";
import { ViewCompanyService } from "../../company/view-company/view_company.service";
import { StoreService } from "../../store/store.service";
import { StorageService } from "../../../service/storage.service";

declare var bootstrap: any;

interface DataResponse {
  order: string[];
  orderNo: string;
  orderHistory: string[];
  tableNo: string;
}

@Component({
  selector: "app-sales-return",
  templateUrl: "./sales-return.component.html",
  styleUrls: ["./sales-return.component.css"],
})
export class SalesReturnComponent {
  busy: boolean = false;
  prodImageUrl!: string;
  salesOrder?: SalesResponse[];
  kitchenOrder?: KitchenOrder[] = [];
  ko!: KitchenOrder;
  kop!: KitchenOrderProduct;
  order: any;
  i: number = 0;
  p: SalesProduct[] = [];
  userId!: string;
  salesCode: string = "0";
  companyId!: string;

  filteredStores: any[] = [];
  companies?: Company[];
  page = 1;
  pageSize = 10;
  pages: number[] = [];
  storedUserType!: string;
  storeId!: string;
  constructor(
    private appSettings: AppSettings,
    private toastService: ToastService,
    private messageService: MessageService,
    private productService: ProductService,
    private authService: AuthService,
    private salesService: SalesService,
    private keyService: KeyService,
    private viewCompanyService: ViewCompanyService,
    private storageService: StorageService,
    private storeService: StoreService
  ) {}

  returnSales(order: KitchenOrder) {
    this.busy = true;
    var model = new CreateSalesReturn();

    order.items
      .filter((i) => i.quantity !== i.qty)
      .map((p) => {
        var product = new SalesProduct();
        product.menuId = p.productId;
        product.quantity = Number.parseInt(p.qty);
        this.p.push(product);
      });

    var sOr = this.salesOrder!.find((sor) => sor.salesCode === order.orderNo);

    // model.reference = '1';
    model.salesReturnDate = new Date().toISOString();
    model.description = "Returned Sales";
    model.discount = sOr!.discount;
    model.storeId = sOr!.storeId;
    // model.transType = "Sales Return";
    model.actionType = sOr!.actionType;
    model.customerId = sOr!.customerId;
    model.companyId = sOr!.companyId;
    model.userId = this.userId;
    model.products = this.p;

    return lastValueFrom(
      this.salesService.returnSales(model, sOr!.transactionId)
    )
      .then(
        (result) => {
          this.toastService.success(this.messageService.operationSuccesful);

          this.getOrderByCompanyFilter();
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

  deductQty(event: MouseEvent, id: string, productId: number) {
    event.preventDefault();

    for (const order of this.kitchenOrder!) {
      for (const item of order.items) {
        if (item.id === productId) {
          if (Number.parseInt(item.qty) < 2) {
            item.qty = "1";
            return;
          }
          var qty = Number.parseInt(item.qty);
          qty--;
          item.qty = qty.toString();
          break;
        }
      }
    }
  }

  addQty(event: MouseEvent, id: string, productId: number) {
    event.preventDefault();
    for (const order of this.kitchenOrder!) {
      for (const item of order.items) {
        if (item.id === productId) {
          if (item.qty === item.quantity) {
            // this.toastService.error(`The quantity in stock is ${Yo}`);
            return;
          }
          var qty = Number.parseInt(item.qty);
          qty++;
          item.qty = qty.toString();

          break;
        }
      }
    }
  }

  getOrderByCompanyFilter() {
    this.busy = true;
    return lastValueFrom(
      this.salesService.getOrderByStoreFilter(
        1,
        100,
        "Offline",
        "",
        this.storeId
      )
    )
      .then(
        (result) => {
          if (result.data?.length! > 0) {
            // Get today's date in the format "YYYY-MM-DD"

            // const todayDate = new Date().toISOString().split("T")[0];
            // // Filter the objects based on today's date
            // const filteredData = result.data!.filter(item => {
            //   const itemDate = new Date(item.salesDate).toISOString().split("T")[0];
            //   return itemDate === todayDate;
            // });

            // this.salesOrder = filteredData;
            // this.salesOrder = result.data;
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

  populateKitchenOrder() {
    if (this.salesOrder?.length! > 0) {
      for (let [index, sales] of this.salesOrder!.entries()) {
        this.ko = new KitchenOrder();
        this.ko.tableNo = sales.restaurantTable;
        this.ko.orderNo = sales.salesCode;
        this.ko.orderType = sales.orderType;
        this.ko.orderTime = sales.salesDate;
        if (sales.orderStatus === 3) {
          this.ko.orderStatus = "Completed";
        }
        if (sales.orderStatus === 2) {
          this.ko.orderStatus = "Cancelled";
        }

        //this.ko.orderStatus = sales.orderStatus === 3 ? 'Completed' : 'not';
        this.ko.status = sales.orderStatus;
        this.ko.orderId = sales._id;
        // this.ko.status = sales.orderStatus;
        this.ko.totalOrderTime =
          sales.minutesTakenToStartPreparation.toString();
        for (let sp of sales.products) {
          this.kop = new KitchenOrderProduct();
          this.kop.id = index + 1 + this.i;
          this.i = this.i + 1;
          this.kop.image = sp.image;
          this.kop.productId = sp.productId;
          this.kop.title = sp.name;
          this.kop.quantity = sp.quantity.toString();
          this.kop.qty = sp.quantity.toString();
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
    // if (storeId) {
    this.getOrderByCompanyFilter();
    // }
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

        this.getOrderByCompanyFilter();
      }
    } catch (error) {
      this.toastService.error(this.messageService.serverError);
    } finally {
      this.busy = false;
    }
  }

  ngOnInit() {
    this.appSettings.appHeaderNone = true;
    this.appSettings.appSidebarNone = true;
    this.appSettings.appContentClass = "p-1 ps-xl-4 pe-xl-4 pt-xl-3 pb-xl-3";
    this.appSettings.appContentFullHeight = true;
    this.prodImageUrl = this.productService.getProductImage();
    this.userId = this.authService.getUserId;
    this.companyId = this.authService.getCompanyId;
    this.storeId = this.authService.getStoreId;
    this.storedUserType = this.storageService.getData(
      this.keyService.USERTYPE_NAME
    );
    // this.getOrdersByCompany();
    // this.getOrderByCompanyFilter();
    this.makeCallBasedOnUserType();
  }

  ngOnDestroy() {
    this.appSettings.appHeaderNone = false;
    this.appSettings.appSidebarNone = false;
    this.appSettings.appContentClass = "";
    this.appSettings.appContentFullHeight = false;
  }
}
