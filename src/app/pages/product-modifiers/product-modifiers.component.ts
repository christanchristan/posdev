import { Component, OnInit, ViewChild } from "@angular/core";
import { ProductModifierService } from "./product-modifier.service";
import { firstValueFrom, lastValueFrom } from "rxjs";

import { SearchResult } from "../../interfaces/search-result";
import { ProductModifier } from "../../models/product-modifier/product_modifier.model";
import { Router } from "@angular/router";
import { MessageService } from "../../service/message.service";
import { ToastService } from "../../service/toast.service";
import { NgbModal } from "@ng-bootstrap/ng-bootstrap";
import { StorageService } from "../../service/storage.service";
import { KeyService } from "../../service/key.service";
import Swal from "sweetalert2";
import { AuthService } from "../../service/auth.service";
import { Company } from "../../models/company/company.model";
import { ViewCompanyService } from "../company/view-company/view_company.service";

@Component({
  selector: "app-product-modifiers",
  templateUrl: "./product-modifiers.component.html",
  styleUrls: ["./product-modifiers.component.css"],
})
export class ProductModifiersComponent {
  pages: number[] = [];
  page = 1;
  pageSize = 10;
  productModifiers?: ProductModifier[];
  searchModifierTerm: string = "";
  busy: boolean = true;
  productModifier?: ProductModifier;
  searchProductModifierTerm: string = "";
  claims: any;
  userType!: string;
  companyId!: string;
  startPage = 1;
  endPage = 10;
  userId!: string;
  companies!: Company[];
  companyIdSelected!: string;

  @ViewChild("viewModal") viewModal: any;
  constructor(
    private productModifierService: ProductModifierService,
    public route: Router,
    private messageService: MessageService,
    private toastService: ToastService,
    private modalService: NgbModal,
    private storageService: StorageService,
    private keyService: KeyService,
    private authService: AuthService,
    private viewCompanyService: ViewCompanyService
  ) {}

  ngOnInit() {
    this.userId = this.storageService.getData(this.keyService.USERID_KEY);
    this.companyId = this.authService.getCompanyId;
    this.userType = this.storageService.getData(this.keyService.USERTYPE_NAME);
    this.claims = this.storageService.getData(this.keyService.CLAIMS_KEY);
    this.validateUser();
  }

  validateUser() {
    if (this.userType == "Company User" || this.userType == "Company Admin") {
      this.getProductModifiersByCompanyId(this.companyId);
      this.getCompaniesByCompanyId(this.companyId);
    }
    if (this.userType == "POS Owner") {
      this.getAllProductModifiers();
      this.getAllComapnies();
    }
  }

  getAllComapnies() {
    return lastValueFrom(
      this.viewCompanyService.getCompanyByPagination(this.page, this.pageSize)
    )
      .then(
        (result) => {
          if (this.companies?.length === 0) {
            this.companies = result.data!;
            this.pages = Array.from(
              { length: result.pages },
              (_, index) => index + 1
            );
          } else {
            this.companies = [];
            this.companies = result.data!;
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

  onCompanySelected(event: any) {
    this.companyIdSelected = event.target.value;
    if (this.companyIdSelected) {
      if (this.companyIdSelected === "0") {
        this.getAllProductModifiers();
      } else {
        this.getProductModifiersByCompanyId(this.companyIdSelected);
      }
    } else {
      this.getAllProductModifiers();
    }
  }

  public getModifier(): Promise<any> {
    return firstValueFrom(
      this.productModifierService.getProductModifier(this.page, this.pageSize)
    );
  }

  getAllProductModifiers(): void {
    this.busy = true;
    this.getModifier()
      .then(
        (result: SearchResult) => {
          if (this.productModifiers?.length === 0) {
            this.productModifiers = result.data;
            this.pages = Array.from(
              { length: result.pages },
              (_, index) => index + 1
            );
          } else {
            this.productModifiers = [];
            this.productModifiers = result.data;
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

  getProductModifiersByCompanyId(companyId: string) {
    this.busy = true;
    return lastValueFrom(
      this.productModifierService.getProductModifierByCompanyId(
        companyId,
        this.page,
        this.pageSize
      )
    )
      .then(
        (result) => {
          if (this.productModifiers?.length === 0) {
            this.productModifiers = result.data;
            this.pages = Array.from(
              { length: result.pages },
              (_, index) => index + 1
            );
          } else {
            this.productModifiers = [];
            this.productModifiers = result.data;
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

  goCreateProductModifier() {
    this.route.navigate(["productModifier/create"]);
  }

  goEditProductModifier(productModifier: ProductModifier) {
    this.route.navigate(["productModifier/edit"]);
    this.storageService.setData(
      this.keyService.PRODUCT_MODIFIER_KEY,
      productModifier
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

  view(productModifier: ProductModifier) {
    this.productModifier = productModifier;
    this.modalService
      .open(this.viewModal, { ariaLabelledBy: "viewModalLabel" })
      .result.then(
        (result) => {},
        (reason) => {}
      );
  }

  public deleteProductModifier(id: string): Promise<any> {
    return firstValueFrom(this.productModifierService.delete(id, this.userId));
  }

  delete(productModifier: ProductModifier) {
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
        this.deleteProductModifier(productModifier.id)
          .then(
            (result) => {
              this.productModifiers = this.productModifiers?.filter(
                (prdMode) => prdMode !== productModifier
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
    this.validateUser();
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
      this.validateUser();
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
      this.validateUser();
    }
  }

  setCurrentPage(page: number) {
    if (page >= 1 && page <= this.pages.length) {
      this.page = page;

      this.validateUser();
    }
  }
}
