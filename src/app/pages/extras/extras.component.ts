import { Component, ViewChild } from "@angular/core";
import { ExtrasServiceService } from "./extras-service.service";
import { firstValueFrom, lastValueFrom } from "rxjs";

import { SearchResult } from "../../interfaces/search-result";
import { Extras } from "../../models/extras/extras.model";
import { Router } from "@angular/router";
import { MessageService } from "../../service/message.service";
import { ToastService } from "../../service/toast.service";
import { NgbModal } from "@ng-bootstrap/ng-bootstrap";
import { StorageService } from "../../service/storage.service";
import { KeyService } from "../../service/key.service";
import Swal from "sweetalert2";
import { AuthService } from "../../service/auth.service";
import { StoreService } from "../store/store.service";
import { Store } from "../../models/store/store.model";
import { Company } from "../../models/company/company.model";
import { ViewCompanyService } from "../company/view-company/view_company.service";

@Component({
  selector: "app-extras",
  templateUrl: "./extras.component.html",
  styleUrls: ["./extras.component.css"],
})
export class ExtrasComponent {
  pages: number[] = [];
  page = 1;
  pageSize = 10;
  extras?: Extras[];
  stores?: Store[];
  companies?: Company[];
  busy: boolean = true;
  imgUrl!: string;
  extra?: Extras;
  searchExtrasTerm: string = "";
  claims: any;
  userType!: string;
  companyId!: string;
  companyIdSelected!: string;
  storeId!: string;
  userId!: string;
  startPage = 1;
  endPage = 10;

  @ViewChild("viewModal") viewModal: any;
  constructor(
    private extrasService: ExtrasServiceService,
    public route: Router,
    private messageService: MessageService,
    private toastService: ToastService,
    private modalService: NgbModal,
    private storageService: StorageService,
    private keyService: KeyService,
    private authService: AuthService,
    private storeService: StoreService,
    private viewCompanyService: ViewCompanyService
  ) {}

  ngOnInit() {
    this.companyId = this.authService.getCompanyId;
    this.userType = this.storageService.getData(this.keyService.USERTYPE_NAME);
    this.claims = this.storageService.getData(this.keyService.CLAIMS_KEY);
    this.storeId = this.storageService.getData(this.keyService.STORE_ID);
    this.userId = this.storageService.getData(this.keyService.USERID_KEY);
    if (this.userType == "Company User" || this.userType == "Company Admin") {
      this.getCompaniesByCompanyId(this.companyId);
      this.getExtrasbyStore(this.companyId, this.storeId);
      // this.getStoresByCompanyId(this.companyId);
    }
    if (this.userType == "POS Owner") {
      this.getAllComapnies();
      this.getAllExtras();
      // this.getAllStores();
    }
  }

  setPageSize(event: any) {
    const selectedValue = event.target.value;
    this.pageSize = selectedValue;

    if (this.pageSize == 20) {
      this.page = Math.round(this.page / 2);

      if (this.page % 10 == 0) {
        this.startPage = this.page - 9;
        this.endPage = this.page;
      } else {
        this.startPage = this.page - (this.page % 10) + 1;
        this.endPage = this.startPage + 9;
      }

      if (this.endPage > this.pages.length / 2) {
        this.endPage = Math.round(this.pages.length / 2);
      } else {
        this.endPage = this.startPage + 9;
      }
    } else if (this.pageSize == 10) {
      this.page = this.page * 2 - 1;
      this.startPage = this.page - (this.page % 10) + 1;
      this.endPage = this.startPage + 9;

      if (this.endPage > this.pages.length * 2) {
        this.endPage = this.pages.length * 2;
      } else {
        this.endPage = this.startPage + 9;
      }
    }
    if (this.userType == "Company User" || this.userType == "Company Admin") {
      this.getExtrasbyStore(this.companyId, this.storeId);
    }
    if (this.userType == "POS Owner") {
      this.getAllExtras();
    }
  }

  setPageRangeSubtract(page: number) {
    if (page >= 1 && page <= this.pages.length) {
      this.page = page;
      if (page === 1) {
        this.startPage = this.page;
        this.endPage = this.startPage + 9;
      } else {
        if (this.endPage === this.pages.length) {
          this.endPage = this.endPage - (this.endPage % 10);
          this.startPage = this.endPage - 9;
        } else {
          this.startPage -= 10;
          this.endPage -= 10;
        }
      }
      if (this.userType == "Company User" || this.userType == "Company Admin") {
        this.getExtrasbyStore(this.companyId, this.storeId);
      }
      if (this.userType == "POS Owner") {
        this.getAllExtras();
      }
    }
  }

  setPageRangeAdd(page: number) {
    if (page >= 1 && page < this.pages.length) {
      this.page = page + 10;
      if (this.page >= this.pages.length) {
        page = this.pages.length;
        this.page = this.pages.length;
        this.endPage = this.pages.length;
        if (this.endPage % 10 === 0) this.startPage = this.endPage - 9;
        else this.startPage = this.pages.length - (this.pages.length % 10) + 1;
      } else {
        this.startPage += 10;
        this.endPage += 10;
        if (this.endPage > this.pages.length) this.endPage = this.pages.length;
      }
      if (this.userType == "Company User" || this.userType == "Company Admin") {
        this.getExtrasbyStore(this.companyId, this.storeId);
      }
      if (this.userType == "POS Owner") {
        this.getAllExtras();
      }
    }
  }

  setCurrentPage(page: number) {
    if (page >= 1 && page <= this.pages.length) {
      this.page = page;

      if (this.userType == "Company User" || this.userType == "Company Admin") {
        this.getExtrasbyStore(this.companyId, this.storeId);
      }
      if (this.userType == "POS Owner") {
        this.getAllExtras();
      }
    }
  }

  public getExtras(): Promise<any> {
    return firstValueFrom(
      this.extrasService.getExtras(this.page, this.pageSize)
    );
  }

  getAllExtras(): void {
    this.busy = true;
    this.getExtras()
      .then(
        (result: SearchResult) => {
          if (this.extras?.length === 0) {
            this.extras = result.data;
            this.pages = Array.from(
              { length: result.pages },
              (_, index) => index + 1
            );
          } else {
            this.extras = [];
            this.extras = result.data;
            this.pages = Array.from(
              { length: result.pages },
              (_, index) => index + 1
            );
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

  getExtrasbyStore(companyId: string, storeId: string) {
    this.busy = true;
    return lastValueFrom(
      this.extrasService.getExtrasByStore(
        companyId,
        storeId,
        this.page,
        this.pageSize
      )
    )
      .then(
        (result) => {
          if (this.extras?.length === 0) {
            this.extras = result.data;
            this.pages = Array.from(
              { length: result.pages },
              (_, index) => index + 1
            );
          } else {
            this.extras = [];
            this.extras = result.data;
            this.pages = Array.from(
              { length: result.pages },
              (_, index) => index + 1
            );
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

  getAllComapnies() {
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
          if (this.stores?.length === 0) {
            this.stores = result.data;
            this.pages = Array.from(
              { length: result.pages },
              (_, index) => index + 1
            );
          } else {
            this.stores = [];
            this.stores = result.data;
            this.pages = Array.from(
              { length: result.pages },
              (_, index) => index + 1
            );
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

  public getStores(): Promise<any> {
    return firstValueFrom(
      this.storeService.getStores(this.page, this.pageSize)
    );
  }

  getAllStores(): void {
    this.busy = true;
    this.getStores()
      .then(
        (result: SearchResult) => {
          if (this.stores?.length === 0) {
            this.stores = result.data;
            this.pages = Array.from(
              { length: result.pages },
              (_, index) => index + 1
            );
          } else {
            this.stores = [];
            this.stores = result.data;
            this.pages = Array.from(
              { length: result.pages },
              (_, index) => index + 1
            );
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

  onCompanySelected(event: any) {
    this.companyIdSelected = event.target.value;
    if (this.companyIdSelected) {
      this.getStoresByCompanyId(this.companyIdSelected);
    } else {
      this.getAllExtras();
    }
  }

  onStoreSelected(event: any) {
    const storeId = event.target.value;
    if (storeId) {
      this.getExtrasbyStore(this.companyIdSelected, storeId);
    }
  }
  goCreateExtra() {
    this.route.navigate(["extras/create"]);
  }

  goEditExtra(extra: Extras) {
    this.route.navigate(["extras/edit"]);
    this.storageService.setData(this.keyService.EXTRAS_KEY, extra);
  }

  view(extra: Extras) {
    this.extra = extra;
    this.modalService
      .open(this.viewModal, { ariaLabelledBy: "viewModalLabel" })
      .result.then(
        (result) => {},
        (reason) => {}
      );
  }

  formatDateToCustomFormat(dateString: string): string {
    const dateObject = new Date(dateString);

    const formattedDate = dateObject.toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });

    return formattedDate;
  }

  public deleteExtra(modifierId: string, userId: string): Promise<any> {
    return firstValueFrom(this.extrasService.delete(modifierId, userId));
  }

  delete(extra: Extras) {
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
        this.busy = true;
        this.deleteExtra(extra.id, this.userId)
          .then(
            (result) => {
              this.extras = this.extras?.filter((extr) => extr !== extra);
              this.toastService.success("Success");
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
