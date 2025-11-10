import { Component, OnInit, ViewChild } from "@angular/core";
import { ModifierService } from "./modifier.service";
import { firstValueFrom, lastValueFrom } from "rxjs";

import { SearchResult } from "../../interfaces/search-result";
import { Modifier } from "../../models/modifiers/modifiers.model";
import { Router } from "@angular/router";
import { MessageService } from "../../service/message.service";
import { ToastService } from "../../service/toast.service";
import { NgbModal } from "@ng-bootstrap/ng-bootstrap";
import { StorageService } from "../../service/storage.service";
import { KeyService } from "../../service/key.service";
import Swal from "sweetalert2";
import { AuthService } from "../../service/auth.service";
import { ViewCompanyService } from "../company/view-company/view_company.service";
import { Company } from "../../models/company/company.model";

@Component({
  selector: "app-modifier",
  templateUrl: "./modifier.component.html",
  styleUrls: ["./modifier.component.css"],
})
export class ModifierComponent implements OnInit {
  pages: number[] = [];
  page = 1;
  pageSize = 10;
  modifiers?: Modifier[];
  busy: boolean = true;
  modifier?: Modifier;
  searchModifierTerm: string = "";
  claims: any;
  userType!: string;
  companyId!: string;
  startPage = 1;
  endPage = 10;
  userId!: string;
  companies?: Company[];
  companyIdSelected!: string;

  @ViewChild("viewModal") viewModal: any;
  constructor(
    private modifierService: ModifierService,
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
      this.getModifiersByCompanyId(this.companyId);
      this.getCompaniesByCompanyId(this.companyId);
    }
    if (this.userType == "POS Owner") {
      this.getAllModifiers();
      this.getAllComapnies();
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

  onCompanySelected(event: any) {
    this.companyIdSelected = event.target.value;
    if (this.companyIdSelected) {
      if (this.companyIdSelected === "0") {
        this.getAllModifiers();
      } else {
        this.getModifiersByCompanyId(this.companyIdSelected);
      }
    } else {
      this.getAllModifiers();
    }
  }

  public getModifier(): Promise<any> {
    return firstValueFrom(
      this.modifierService.getModifier(this.page, this.pageSize)
    );
  }

  getAllModifiers(): void {
    this.busy = true;
    this.getModifier()
      .then(
        (result: SearchResult) => {
          if (this.modifiers?.length === 0) {
            this.modifiers = result.data;
            this.pages = Array.from(
              { length: result.pages },
              (_, index) => index + 1
            );
          } else {
            this.modifiers = [];
            this.modifiers = result.data;
            this.pages = Array.from(
              { length: result.pages },
              (_, index) => index + 1
            );
          }
        },
        (reject) => {
          this.toastService.error("No Modifier Found");
        }
      )
      .catch((error) => {
        this.toastService.error(this.messageService.serverError);
      })
      .finally(() => {
        this.busy = false;
      });
  }

  getModifiersByCompanyId(companyId: string) {
    this.busy = true;
    return lastValueFrom(
      this.modifierService.getModifierByCompanyId(
        companyId,
        this.page,
        this.pageSize
      )
    )
      .then(
        (result) => {
          if (this.modifiers?.length === 0) {
            this.modifiers = result.data;
            this.pages = Array.from(
              { length: result.pages },
              (_, index) => index + 1
            );
          } else {
            this.modifiers = [];
            this.modifiers = result.data;
            this.pages = Array.from(
              { length: result.pages },
              (_, index) => index + 1
            );
          }
        },
        (reject) => {
          this.toastService.error("No Modifier Found");
        }
      )
      .catch((error) => {
        this.toastService.error(this.messageService.serverError);
      })
      .finally(() => {
        this.busy = false;
      });
  }

  goCreateModifier() {
    this.route.navigate(["modifier/create"]);
  }

  goEditModifier(modifier: Modifier) {
    this.route.navigate(["modifier/edit"]);
    this.storageService.setData(this.keyService.MODIFIER_KEY, modifier);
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

  view(modifier: Modifier) {
    this.modifier = modifier;
    this.modalService
      .open(this.viewModal, { ariaLabelledBy: "viewModalLabel" })
      .result.then(
        (result) => {},
        (reason) => {}
      );
  }

  public deleteModifier(id: string): Promise<any> {
    return firstValueFrom(this.modifierService.delete(id, this.userId));
  }

  delete(modifier: Modifier) {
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
        this.deleteModifier(modifier.id)
          .then(
            (result) => {
              this.modifiers = this.modifiers?.filter(
                (mode) => mode !== modifier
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
}
