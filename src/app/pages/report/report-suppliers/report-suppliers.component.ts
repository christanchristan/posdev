import { Component, OnInit } from "@angular/core";
import { FormControl, FormGroup, Validators } from "@angular/forms";
import { Company } from "../../../models/company/company.model";
import { UserType } from "../../../models/usertypes/usertype.model";
import { StorageService } from "../../../service/storage.service";
import { KeyService } from "../../../service/key.service";
import { AuthService } from "../../../service/auth.service";
import { ViewCompanyService } from "../../company/view-company/view_company.service";
import { SupplierReport } from "../../../models/supplier/supplier-report";
import { ReportService } from "../report.service";
import { lastValueFrom } from "rxjs";
import * as XSLX from "xlsx";
import { Supplier } from "../../../models/supplier/supllier.model";
import { SupplierService } from "../../supplier/supplier.service";

@Component({
  selector: "app-report-suppliers",
  templateUrl: "./report-suppliers.component.html",
  styleUrls: ["./report-suppliers.component.css"],
})
export class ReportSuppliersComponent implements OnInit {
  busy: boolean = true;
  companies?: Company[];
  userTypes?: UserType[];
  storedUserType?: string;
  companyIdAdmin!: string;
  companyId!: string;
  supplierId!:string;
  suppliers: SupplierReport[] = [];
  supplier!: SupplierReport;
  suppliersarr?: Supplier[];
  pages: number[] = [];
  page: number = 1;
  pageSize: number = 10;
  startPage = 1;
  endPage = 10;
  form = new FormGroup({
    companyId: new FormControl("", [Validators.required]),
    supplierId: new FormControl("", [Validators.required]),
  });

  constructor(
    private storageService: StorageService,
    private keyService: KeyService,
    private authService: AuthService,
    private viewCompanyService: ViewCompanyService,
    private reportService: ReportService,
    private supplierService: SupplierService
  ) {}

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
      this.getSuppliersByCompanyId(this.companyIdAdmin!);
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

  getSuppliersByCompanyId(companyId: string) {
    this.busy = true;
    return lastValueFrom(
      this.supplierService.getSuppliersbyCompany(
        this.page,
        this.pageSize,
        companyId
      )
    )
      .then(
        (result) => {
          if (this.suppliersarr?.length === 0) {
            this.suppliersarr = result.data;
            this.pages = Array.from(
              { length: result.pages },
              (_, index) => index + 1
            );
          } else {
            this.suppliersarr = [];
            this.suppliersarr = result.data;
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

  getSuppliersReport(companyId: string, supplierId: string) {
    if (supplierId === "0") {
      return lastValueFrom(
        this.reportService.getSuppliersByCompanyIdReport(
          companyId,
          supplierId,
          this.page,
          this.pageSize
        )
      )
        .then(
          (result) => {
            this.suppliers = result.data;
          },
          (reject) => {}
        )
        .catch((error) => {})
        .finally(() => {
          this.busy = false;
        });
    } else {
      return lastValueFrom(
        this.reportService.getSuppliersByCompanyIdReport(
          companyId,
          supplierId,
          this.page,
          this.pageSize
        )
      )
        .then(
          (result) => {
            this.suppliers.push(result);
            this.pages = Array.from(
              { length: result.pages },
              (_, index) => index + 1
            );
          },
          (reject) => {}
        )
        .catch((error) => {})
        .finally(() => {
          this.busy = false;
        });
    }
  }

  onCompanyChange(event: any) {
    const companyId = event.target.value;
    this.companyId = companyId;
    if (companyId) {
      this.getSuppliersByCompanyId(companyId);
    }
  }

  onSupplierChange(event: any) {
    this.supplierId = event.target.value;

  }

  generateReport() {
    let companyId, supplierId;
    this.busy = true;
    this.suppliers = [];

    if (this.storedUserType == "POS Owner") {
      companyId =this.companyId;
    } else {
      companyId = this.companyIdAdmin;
    }
    supplierId = this.supplierId;
    if (supplierId == "") {
      supplierId = "0";
    }
    this.getSuppliersReport(companyId!, supplierId!);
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
