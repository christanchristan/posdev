import { Component, OnChanges, OnInit, SimpleChanges } from "@angular/core";
import { FormBuilder, FormControl, FormGroup, Validators } from "@angular/forms";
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

import * as XSLX from "xlsx";
import { SearchResult } from "../../../interfaces/search-result";
@Component({
  selector: "app-report-customers",
  templateUrl: "./report-customers.component.html",
  styleUrls: ["./report-customers.component.css"],
})
export class ReportCustomersComponent implements OnInit {
  busy: boolean = true;
  companies?: Company[];
  userTypes?: UserType[];
  customersarr?: Customer[];
  storedUserType?: string;
  companyIdAdmin?: string;
  customers: CustomerReport[] = [];
  customer!: CustomerReport;
  pages: number[] = [];
  page: number = 1;
  pageSize: number = 10;
  startPage = 1;
  endPage = 10;
  companyId!: string;
  customerId!: string;

  form = new FormGroup({
    companyId: new FormControl("", [Validators.required]),
    customerId: new FormControl("", [Validators.required]),
    fromDate: new FormControl(""),
    toDate: new FormControl(""),
  });

  constructor(
    private storageService: StorageService,
    private keyService: KeyService,
    private authService: AuthService,
    private viewCompanyService: ViewCompanyService,
    private reportService: ReportService,
    private customerService: CustomerService,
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

  getCustomerReport(
    companyId: string,
    customerId: string,
    fromDate: string,
    toDate: string
  ) {
    if (customerId === "0") {
      return lastValueFrom(
        this.reportService.getCustomersByCompanyIdReport(
          companyId,
          customerId,
          this.page,
          this.pageSize,
          fromDate,
          toDate
        )
      )
        .then(
          (result) => {
            this.customers = result.data;
            this.pages = Array.from(
              { length: result.pages },
              (_, index) => index + 1
            );
          },
          (reject) => { }
        )
        .catch((error) => { })
        .finally(() => {
          this.busy = false;
        });
    } else {
      return lastValueFrom(
        this.reportService.getCustomersByCompanyIdReport(
          companyId,
          customerId,
          this.page,
          this.pageSize,
          fromDate,
          toDate
        )
      )
        .then(
          (result) => {
            this.customers.push(result);
            this.pages = Array.from(
              { length: result.pages },
              (_, index) => index + 1
            );
          },
          (reject) => { }
        )
        .catch((error) => { })
        .finally(() => {
          this.busy = false;
        });
    }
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
    let companyId, customerId, fromDate, toDate;
    this.busy = true;
    this.customers = [];

    if (this.storedUserType == "POS Owner") {
      companyId = this.companyId;
    } else {
      companyId = this.companyIdAdmin;
    }
    // customerId = this.form.get("customerId")?.value!;
    customerId = this.customerId;
    fromDate = this.form.get("fromDate")?.value!;
    toDate = this.form.get("toDate")?.value!;
    if (fromDate == "" && toDate != "") {
      fromDate = "1212-12-12";
    }
    if (toDate == "") {
      toDate = Date();
    }
    if (fromDate == "") {
      fromDate = "0";
    }
    if (customerId == "") {
      customerId = "0";
    }
    this.getCustomerReport(companyId!, customerId!, fromDate, toDate);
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
