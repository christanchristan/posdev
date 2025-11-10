import { Component, OnInit, ViewChild } from "@angular/core";
import { PurchaseService } from "../purchase.service";
import { firstValueFrom, lastValueFrom } from "rxjs";

import { SearchResult } from "../../../interfaces/search-result";
import { Purchase } from "../../../models/purchase/purchase.model";
import { Router } from "@angular/router";
import { MessageService } from "../../../service/message.service";
import { ToastService } from "../../../service/toast.service";
import { NgbModal } from "@ng-bootstrap/ng-bootstrap";
import { StorageService } from "../../../service/storage.service";
import { KeyService } from "../../../service/key.service";
import { AuthService } from "../../../service/auth.service";
import Swal from "sweetalert2";

@Component({
  selector: "app-view-purchase",
  templateUrl: "./view-purchase.component.html",
  styleUrls: ["./view-purchase.component.css"],
})
export class ViewPurchaseComponent implements OnInit {
  pages: number[] = [];
  page = 1;
  pageSize = 10;
  PurchaseData?: Purchase[];
  busy: boolean = true;
  imgUrl!: string;
  purchase!: Purchase;
  searchPurchaseTerm: string = "";
  claims: any;
  userType!: string;
  companyId!: string;
  startPage = 1;
  endPage = 10;

  @ViewChild("viewModal") viewModal: any;
  constructor(
    private purchaseService: PurchaseService,
    public route: Router,
    private messageService: MessageService,
    private toastService: ToastService,
    private modalService: NgbModal,
    private storageService: StorageService,
    private keyService: KeyService,
    private authService: AuthService
  ) {}

  ngOnInit() {
    this.claims = this.storageService.getData(this.keyService.CLAIMS_KEY);
    this.companyId = this.authService.getCompanyId;
    this.userType = this.storageService.getData(this.keyService.USERTYPE_NAME);
    if (this.userType == "Company User" || this.userType == "Company Admin") {
      this.getPurchaseByCompanyId(this.companyId);
    }
    if (this.userType == "POS Owner") {
      this.getAllPurchase();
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
      this.getPurchaseByCompanyId(this.companyId);
    }
    if (this.userType == "POS Owner") {
      this.getAllPurchase();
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
        this.getPurchaseByCompanyId(this.companyId);
      }
      if (this.userType == "POS Owner") {
        this.getAllPurchase();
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
        this.getPurchaseByCompanyId(this.companyId);
      }
      if (this.userType == "POS Owner") {
        this.getAllPurchase();
      }
    }
  }

  setCurrentPage(page: number) {
    if (page >= 1 && page <= this.pages.length) {
      this.page = page;
      if (this.userType == "Company User" || this.userType == "Company Admin") {
        this.getPurchaseByCompanyId(this.companyId);
      }
      if (this.userType == "POS Owner") {
        this.getAllPurchase();
      }
    }
  }

  public getPuchases(): Promise<any> {
    return firstValueFrom(
      this.purchaseService.getPurchases(this.page, this.pageSize)
    );
  }

  getAllPurchase(): void {
    this.busy = true;
    this.getPuchases()
      .then(
        (result: SearchResult) => {
          if (this.PurchaseData?.length === 0) {
            this.PurchaseData = result.data;
            this.pages = Array.from(
              { length: result.pages },
              (_, index) => index + 1
            );
          } else {
            this.PurchaseData = [];
            this.PurchaseData = result.data;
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

  getPurchaseByCompanyId(companyId: string) {
    this.busy = true;
    return lastValueFrom(
      this.purchaseService.getPurchaseByCompany(
        this.page,
        this.pageSize,
        companyId
      )
    )
      .then(
        (result) => {
          if (this.PurchaseData?.length === 0) {
            this.PurchaseData = result.data;
            this.pages = Array.from(
              { length: result.pages },
              (_, index) => index + 1
            );
          } else {
            this.PurchaseData = [];
            this.PurchaseData = result.data;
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

  goCreatePurchase() {
    this.route.navigate(["purchase/create"]);
  }

  goEditPurchase(purchase: Purchase) {
    this.route.navigate(["purchase/edit"]);
    this.storageService.setData(this.keyService.PURCHASE_KEY, purchase);
  }

  view(purchase: Purchase) {
    this.purchase = purchase;
    this.modalService
      .open(this.viewModal, { ariaLabelledBy: "viewModalLabel" })
      .result.then(
        (result) => {},
        (reason) => {}
      );
  }

  public deletePurchase(id: string): Promise<any> {
    return firstValueFrom(this.purchaseService.delete(id));
  }

  delete(purchase: Purchase) {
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
        this.deletePurchase(purchase.transactionId)
          .then(
            (result) => {
              this.PurchaseData = this.PurchaseData?.filter(
                (purch) => purch !== purchase
              );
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

  approve(purchase: Purchase) {
    Swal.fire({
      title: "Are you sure?",
      text: "You won't be able to revert this!",
      icon: "success",
      showCancelButton: true,
      confirmButtonColor: "#3085d6",
      cancelButtonColor: "#d33",
      confirmButtonText: "Yes, Approve it!",
    }).then((result) => {
      if (result.isConfirmed) {
        this.busy = true;
        if (purchase.company && purchase.company.id && purchase.transactionId) {
          this.approvePurchases(purchase.company.id, purchase.transactionId)
            .then(
              (result) => {
                this.toastService.success("Success");
                this.getPurchaseByCompanyId(this.companyId);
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
        } else {
          this.toastService.error("Company ID or Transaction ID is undefined");
          this.busy = false;
        }
      }
    });
  }

  public approvePurchases(companyId: string, transcode: string): Promise<any> {
    return firstValueFrom(
      this.purchaseService.approvePurchase(companyId, transcode)
    );
  }
}
