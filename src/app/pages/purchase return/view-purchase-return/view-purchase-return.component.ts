import { Component, OnInit, ViewChild } from "@angular/core";

import { PurchaseReturnService } from "../purchase-return.service";
import { firstValueFrom, lastValueFrom } from "rxjs";
import { SearchResult } from "../../../interfaces/search-result";
import { PurchaseReturn } from "../../../models/purchase-return/purchase-return.model";
import { Router } from "@angular/router";
import { MessageService } from "../../../service/message.service";
import { ToastService } from "../../../service/toast.service";
import { NgbModal } from "@ng-bootstrap/ng-bootstrap";
import { StorageService } from "../../../service/storage.service";
import { KeyService } from "../../../service/key.service";
import Swal from "sweetalert2";

@Component({
  selector: "app-view-purchase-return",
  templateUrl: "./view-purchase-return.component.html",
  styleUrls: ["./view-purchase-return.component.css"],
})
export class ViewPurchaseReturnComponent implements OnInit {
  pages: number[] = [];
  page = 1;
  pageSize = 10;
  purchaseReturnData?: PurchaseReturn[];
  busy: boolean = true;
  imgUrl!: string;
  purchaseReturn!: PurchaseReturn;
  searchPurchaseReturnTerm: string = "";
  claims: any;
  userType!: string;
  companyId!: string;
  startPage = 1;
  endPage = 10;

  @ViewChild("viewModal") viewModal: any;
  constructor(
    private purchaseReturnService: PurchaseReturnService,
    public route: Router,
    private messageService: MessageService,
    private toastService: ToastService,
    private modalService: NgbModal,
    private storageService: StorageService,
    private keyService: KeyService
  ) {}

  ngOnInit() {
    this.claims = this.storageService.getData(this.keyService.CLAIMS_KEY);
    this.userType = this.storageService.getData(this.keyService.USERTYPE_NAME);
    this.companyId = this.storageService.getData(this.keyService.COMPANYID_KEY);
    if (this.userType == "Company User" || this.userType == "Company Admin") {
      this.getPurchaseReturnByCompanyId(this.companyId);
    }
    if (this.userType == "POS Owner") {
      this.getAllPurchaseReturn();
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
      this.getPurchaseReturnByCompanyId(this.companyId);
    }
    if (this.userType == "POS Owner") {
      this.getAllPurchaseReturn();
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
        this.getPurchaseReturnByCompanyId(this.companyId);
      }
      if (this.userType == "POS Owner") {
        this.getAllPurchaseReturn();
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
        this.getPurchaseReturnByCompanyId(this.companyId);
      }
      if (this.userType == "POS Owner") {
        this.getAllPurchaseReturn();
      }
    }
  }

  setCurrentPage(page: number) {
    // Ensure the clicked page is within the valid range
    if (page >= 1 && page <= this.pages.length) {
      this.page = page;
      if (this.userType == "Company User" || this.userType == "Company Admin") {
        this.getPurchaseReturnByCompanyId(this.companyId);
      }
      if (this.userType == "POS Owner") {
        this.getAllPurchaseReturn();
      }
    }
  }

  public getPurchaseReturn(): Promise<any> {
    return firstValueFrom(
      this.purchaseReturnService.getPurchaseReturn(this.page, this.pageSize)
    );
  }

  getAllPurchaseReturn(): void {
    this.busy = true;
    this.getPurchaseReturn()
      .then(
        (result: SearchResult) => {
          if (this.purchaseReturnData?.length === 0) {
            this.purchaseReturnData = result.data;
            this.pages = Array.from(
              { length: result.pages },
              (_, index) => index + 1
            );
          } else {
            this.purchaseReturnData = [];
            this.purchaseReturnData = result.data;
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

  getPurchaseReturnByCompanyId(companyId: string) {
    this.busy = true;
    return lastValueFrom(
      this.purchaseReturnService.getPurchaseReturnByCompany(
        this.page,
        this.pageSize,
        companyId
      )
    )
      .then(
        (result) => {
          if (this.purchaseReturnData?.length === 0) {
            this.purchaseReturnData = result.data;
            this.pages = Array.from(
              { length: result.pages },
              (_, index) => index + 1
            );
          } else {
            this.purchaseReturnData = [];
            this.purchaseReturnData = result.data;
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

  goCreatePurchaseReturn() {
    this.route.navigate(["purchase-return/create"]);
  }

  goEditPurchaseReturn(purchaseReturn: PurchaseReturn) {
    this.route.navigate(["purchase-return/edit"]);
    this.storageService.setData(
      this.keyService.PURCHASE_RETURN_KEY,
      purchaseReturn
    );
  }

  view(purchaseReturn: PurchaseReturn) {
    this.purchaseReturn = purchaseReturn;
    // this.userId = user.id!;
    this.modalService
      .open(this.viewModal, { ariaLabelledBy: "viewModalLabel" })
      .result.then(
        (result) => {
          // Handle close (if needed)
        },
        (reason) => {
          // Handle dismiss (if needed)
        }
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

  public deletePurchaseReturn(id: string): Promise<any> {
    return firstValueFrom(this.purchaseReturnService.delete(id));
  }

  delete(purchaseReturn: PurchaseReturn) {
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
        this.deletePurchaseReturn(purchaseReturn.transactionId)
          .then(
            (result) => {
              this.purchaseReturnData = this.purchaseReturnData?.filter(
                (purchret) => purchret !== purchaseReturn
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

  approve(purchaseReturn: PurchaseReturn) {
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
        if (
          purchaseReturn.company &&
          purchaseReturn.company.id &&
          purchaseReturn.transactionId
        ) {
          this.approvePurchaseReturns(
            purchaseReturn.company.id,
            purchaseReturn.transactionId
          )
            .then(
              (result) => {
                this.toastService.success("Success");
              },
              (reject) => {
                this.toastService.error(this.messageService.serverError);
                this.getPurchaseReturnByCompanyId(this.companyId);
              }
            )
            .catch((error) => {
              this.toastService.error(error);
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

  public approvePurchaseReturns(
    companyId: string,
    transcode: string
  ): Promise<any> {
    return firstValueFrom(
      this.purchaseReturnService.approvePurchaseReturn(companyId, transcode)
    );
  }
}
