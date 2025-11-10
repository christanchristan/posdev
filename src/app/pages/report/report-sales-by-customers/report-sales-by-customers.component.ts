import { Component, OnInit, ViewChild } from "@angular/core";
import { FormControl, FormGroup, Validators } from "@angular/forms";
import { Company } from "../../../models/company/company.model";
import { UserType } from "../../../models/usertypes/usertype.model";
import { StorageService } from "../../../service/storage.service";
import { KeyService } from "../../../service/key.service";
import { AuthService } from "../../../service/auth.service";
import { ViewCompanyService } from "../../company/view-company/view_company.service";
import { CustomerReport } from "../../../models/customer/customer-report.model";
import { ReportService } from "../report.service";
import { lastValueFrom } from "rxjs";
import { CustomerService } from "../../customer/customer.service";
import { Customer } from "../../../models/customer/customer.model";
import { CustomerSales } from "../../../models/sales/sales_customer.model";
import { ToastService } from "../../../service/toast.service";
import { MessageService } from "../../../service/message.service";
import { NgbModal } from "@ng-bootstrap/ng-bootstrap";
import * as XSLX from "xlsx";

@Component({
  selector: "app-report-sales-by-customers",
  templateUrl: "./report-sales-by-customers.component.html",
  styleUrls: ["./report-sales-by-customers.component.css"],
})
export class ReportSalesByCustomersComponent {
  busy: boolean = true;
  companies?: Company[];
  userTypes?: UserType[];
  customersarr?: Customer[];
  storedUserType?: string;
  companyIdAdmin?: string;
  companyId?: string;
  customers: CustomerReport[] = [];
  //customer!: CustomerReport;

  customerData!: CustomerSales[];
  customer?: CustomerSales;
  pages: number[] = [];
  page: number = 1;
  pageSize: number = 10;
  startPage = 1;
  endPage = 10;
  fromDate: string = "0";
  toDate: string = this.customerService.getCurrentDate();
  customerId: string = "0";

  form = new FormGroup({
    companyId: new FormControl("", [Validators.required]),
    customerId: new FormControl("", [Validators.required]),
    fromDate: new FormControl(""),
    toDate: new FormControl(""),
  });

  @ViewChild("viewModal") viewModal: any;
  constructor(
    private storageService: StorageService,
    private keyService: KeyService,
    private authService: AuthService,
    private viewCompanyService: ViewCompanyService,
    private reportService: ReportService,
    private customerService: CustomerService,
    private toastService: ToastService,
    private messageService: MessageService,
    private modalService: NgbModal
  ) { }

  ngOnInit(): void {
    this.busy = true;
    this.companyIdAdmin = this.authService.getCompanyId;
    this.storedUserType = this.storageService.getData(
      this.keyService.USERTYPE_NAME
    );
    this.validateCalls();
    this.busy = false;
  }

  validateCalls() {
    this.busy = true;
    if (this.storedUserType == "POS Owner") {
      this.getAllComapnies();
    }
    if (this.storedUserType == "Company Admin") {
      this.getCompaniesByCompanyId(this.companyIdAdmin!);
      this.getCustomersByCompanyId(this.companyIdAdmin!);
    }
  }

  ontoDateSelected(event: any): void {
    this.fromDate = event.target.value;
  }

  onfromDateSelected(event: any): void {
    this.toDate = event.target.value;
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
        (reject) => { }
      )
      .catch((error) => { })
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
        (reject) => { }
      )
      .catch((error) => { })
      .finally(() => {
        this.busy = false;
      });
  }

  getCustomersByCompanyId(companyId: string) {
    this.busy = true;
    return lastValueFrom(
      this.customerService.getCustomersbyCompany(
        this.page,
        this.pageSize,
        companyId
      )
    )
      .then(
        (result) => {
          if (this.customersarr?.length === 0) {
            this.customersarr = result.data;
            this.pages = Array.from(
              { length: result.pages },
              (_, index) => index + 1
            );
          } else {
            this.customersarr = [];
            this.customersarr = result.data;
            this.pages = Array.from(
              { length: result.pages },
              (_, index) => index + 1
            );
          }
        },
        (reject) => { }
      )
      .catch((error) => { })
      .finally(() => {
        this.busy = false;
      });
  }

  getSalesByCustomerReport(companyId: string) {
    this.busy = true;

    // Check if customer is selected
    // if (
    //   !this.form.controls.customerId.dirty ||
    //   this.form.controls.customerId.value === null
    // ) {
    //   this.toastService.error("Please select a customer.");
    //   this.busy = false;
    //   return;
    // }

    if (this.customerId == null ) {
      this.toastService.error("Please select a customer.");
      this.busy = false;
      return;
    }

    // Check if form controls are modified, if not use initial values
    const customerIDValue = this.customerId;
    // this.form.controls.customerId.dirty &&
    //   this.form.controls.customerId.value !== null
    //   ? this.form.controls.customerId.value
    //   : this.customerId;

    const fromValue =
      this.form.controls.fromDate.dirty &&
        this.form.controls.fromDate.value !== null
        ? this.form.controls.fromDate.value
        : this.fromDate;

    const toValue =
      this.form.controls.toDate.dirty &&
        this.form.controls.toDate.value !== null
        ? this.form.controls.toDate.value
        : this.toDate;

    return lastValueFrom(
      this.reportService.getSalesByCustomerIdReport(
        companyId,
        customerIDValue,
        fromValue,
        toValue
      )
    )
      .then(
        (result: any) => {
          if (result && result.salesData) {
            if (Array.isArray(result.salesData)) {
              this.customerData = result.salesData;
            }
          } else {
            if (this.customerData) {
              this.customerData.push(result);
            } else {
              this.customerData = [result];
            }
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
  
  onCompanyChange(event: any) {
    const companyId = event.target.value;
    this.companyId = companyId;
    if (companyId) {
      this.getCustomersByCompanyId(companyId);
    }

  }

  onCustomerChange(event: any) {
    const customerId = event.target.value;
    this.customerId = customerId;
  }

  generateReport() {
    let companyId;
    this.busy = true;
    this.customers = [];

    if (this.storedUserType == "POS Owner") {
      companyId = this.companyId;
    } else {
      companyId = this.companyIdAdmin;
    }
    this.getSalesByCustomerReport(companyId!);
  }

  exportExcel() {
    let filename = "pos.xlsx";
    let data = document.getElementById("table-data-sup");
    const ws: XSLX.WorkSheet = XSLX.utils.table_to_sheet(data);
    const wb: XSLX.WorkBook = XSLX.utils.book_new();
    XSLX.utils.book_append_sheet(wb, ws, "Sheet1");
    XSLX.writeFile(wb, filename);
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

    this.validateCalls();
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
      this.validateCalls();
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
      this.validateCalls();
    }
  }

  setCurrentPage(page: number) {
    // Ensure the clicked page is within the valid range
    if (page >= 1 && page <= this.pages.length) {
      this.page = page;
      this.validateCalls();
    }
  }
}
