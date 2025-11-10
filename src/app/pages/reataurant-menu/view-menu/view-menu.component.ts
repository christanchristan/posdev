import { Component, OnInit, ViewChild } from "@angular/core";
import { AppSettings } from "../../../service/app-settings.service";
import { firstValueFrom, lastValueFrom } from "rxjs";

import { SearchResult } from "../../../interfaces/search-result";
import { Product } from "../../../models/product/product.model";
import { Router } from "@angular/router";
import { MessageService } from "../../../service/message.service";
import { ToastService } from "../../../service/toast.service";
import { StorageService } from "../../../service/storage.service";
import { KeyService } from "../../../service/key.service";
import { Store } from "../../../models/store/store.model";
import { ViewCompanyService } from "../../company/view-company/view_company.service";
import { Company } from "../../../models/company/company.model";
import { StoreService } from "../../store/store.service";
import { FormControl, FormGroup, Validators } from "@angular/forms";
import { StockService } from "../../stock.service";
import { Stock } from "../../../models/stock/stock.model";
import { StockProduct } from "../../../models/stock/stock.product";
import { AuthService } from "../../../service/auth.service";
import Swal from "sweetalert2";
import { NumberFormat } from "xlsx";
import { HttpClient } from "@angular/common/http";
import { RestaurantMenuService } from "../restaurant-menu.service";
import { RestaurantMenu } from "../../../models/restaurant-menu/restaurant-menu.model";

@Component({
  selector: "app-view-menu",
  templateUrl: "./view-menu.component.html",
  styleUrls: ["./view-menu.component.css"],
})
export class ViewMenuComponent {
  menu: any;
  page = 1;
  pageSize = 10;
  productData!: Product[];
  stores?: Store[];
  companies?: Company[];
  pages: number[] = [];
  busy: boolean = true;
  imgUrl!: string;
  product!: Product;
  claims: any;
  storedUserType!: string;
  companyId!: string;
  filteredStores: any[] = [];
  menuData?: RestaurantMenu[];

  @ViewChild("viewModal") viewModal: any;
  constructor(
    private appSettings: AppSettings,
    private restaurantMenuService: RestaurantMenuService,
    public route: Router,
    private messageService: MessageService,
    private toastService: ToastService,
    private storageService: StorageService,
    private keyService: KeyService,
    private viewCompanyService: ViewCompanyService,
    private storeService: StoreService,
    private authService: AuthService
  ) {}

  form = new FormGroup({
    companyId: new FormControl("", [Validators.required]),
    storeId: new FormControl("", [Validators.required]),
  });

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

  ngOnInit() {
    this.busy = true;
    this.claims = this.storageService.getData(this.keyService.CLAIMS_KEY);
    this.companyId = this.authService.getCompanyId;
    this.appSettings.appHeaderNone = true;
    this.appSettings.appSidebarNone = true;
    this.appSettings.appContentClass = "p-1 ps-xl-4 pe-xl-4 pt-xl-3 pb-xl-3";
    this.appSettings.appContentFullHeight = true;
    this.imgUrl = this.restaurantMenuService.getRestaurantMenuImage();
    this.storedUserType = this.storageService.getData(
      this.keyService.USERTYPE_NAME
    );
    this.validateCalls();
    this.getInitialProductLists();
    this.busy = false;
  }

  validateCalls() {
    this.busy = true;

    if (this.storedUserType == "POS Owner") {
      // Use Promise.all to wait for both promises to resolve
      Promise.all([this.getAllCompanies()]).finally(() => {
        this.busy = false;
      });
    }

    if (
      this.storedUserType == "Company Admin" ||
      this.storedUserType == "Company User"
    ) {
      // Use Promise.all to wait for both promises to resolve
      Promise.all([this.getCompaniesByCompanyId(this.companyId)]).finally(
        () => {
          this.busy = false;
        }
      );
    }
  }

  async getInitialProductLists() {
    try {
      if (this.storedUserType == "POS Owner") {
        // Get all companies
        await this.getAllCompanies();
      }

      if (
        this.storedUserType == "Company Admin" ||
        this.storedUserType == "Company User"
      ) {
        // Get companies by company ID
        await this.getCompaniesByCompanyId(this.companyId);
      }

      // Check if there are any companies
      if (this.companies && this.companies.length > 0) {
        // Select the first company's ID
        const firstCompanyId = this.companies[0]?.id;

        if (firstCompanyId) {
          // Get stores by company ID
          await this.getStoresByCompanyId(firstCompanyId);

          // Check if there are any stores
          if (this.filteredStores && this.filteredStores.length > 0) {
            // Select the first store's ID
            const firstStoreId = this.filteredStores[0]?.id;

            if (firstStoreId) {
              // Get stocks by store ID
              await this.getRestaurantByStoreID(firstStoreId);
            }
          }
        }
      }
    } catch (error) {
      this.toastService.error(this.messageService.serverError);
    }
  }

  onCompanyChange(event: any) {
    const companyId = event.target.value;
    if (companyId) {
      this.companyId = companyId;
      this.menuData = [];
      this.getStoresByCompanyId(companyId);
    }
  }

  onStoreChange(event: any) {
    const storeId = event.target.value;
    if (storeId) {
      this.getRestaurantByStoreID(storeId);
    }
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
      .catch((error) => {})
      .finally(() => {
        this.busy = false;
      });
  }

  getCompaniesByCompanyId(companyId: string) {
    return lastValueFrom(this.viewCompanyService.getCompanyById(companyId))
      .then(
        (result) => {
          this.companies = [];
          this.companies.push(result);
        },
        (reject) => {}
      )
      .catch((error) => {})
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

  getRestaurantByStoreID(storeId: string) {
    this.busy = true;
    return lastValueFrom(
      this.restaurantMenuService.getRestaurantMenuByStore(
        storeId,
        this.companyId,
        1,
        100
      )
    )
      .then(
        (result) => {
          this.menuData = result.data;
        },
        (reject) => {
          this.toastService.error("No Product Found");
        }
      )
      .catch((error) => {
        this.toastService.error(this.messageService.serverError);
      })
      .finally(() => {
        this.busy = false;
      });
  }

  ngOnDestroy() {
    this.appSettings.appHeaderNone = false;
    this.appSettings.appSidebarNone = false;
    this.appSettings.appContentClass = "";
    this.appSettings.appContentFullHeight = false;
  }

  editMenu(menu: RestaurantMenu) {
    this.route.navigate(["/restaurantMenu/edit"]);
    this.storageService.setData(this.keyService.RESTAURANT_MENU_KEY, menu);
  }

  public deleteProduct(id: string): Promise<any> {
    return firstValueFrom(this.restaurantMenuService.delete(id));
  }

  delete(id: string) {
    Swal.fire({
      title: "Are you sure?",
      text: "You won't be able to revert this!",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#3085d6",
      cancelButtonColor: "#d33",
      confirmButtonText: "Yes, delete it!",
    }).then((result) => {
      if (result.isConfirmed) {
        this.deleteProduct(id)
          .then(
            (result) => {
              this.toastService.success("Success");
              this.getInitialProductLists();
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
    });
  }
}
