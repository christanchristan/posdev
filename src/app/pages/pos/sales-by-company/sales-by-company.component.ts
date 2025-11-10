import { Component, ViewChild } from "@angular/core";
import { AuthService } from "../../../service/auth.service";
import { StorageService } from "../../../service/storage.service";
import { SalesService } from "../sales.service";
import { ToastService } from "../../../service/toast.service";
import { MessageService } from "../../../service/message.service";
import { KeyService } from "../../../service/key.service";
import { ViewCompanyService } from "../../company/view-company/view_company.service";
import { Company } from "../../../models/company/company.model";
import { lastValueFrom } from "rxjs";
import { FormControl, FormGroup, Validators } from "@angular/forms";
import { SalesResponse } from "../../../models/sales/sales_response.model";
import { NgbModal } from "@ng-bootstrap/ng-bootstrap";
import * as XSLX from "xlsx";

@Component({
  selector: "app-sales-by-company",
  templateUrl: "./sales-by-company.component.html",
  styleUrls: ["./sales-by-company.component.css"],
})
export class SalesByCompanyComponent {
  busy: boolean = true;
  usertype!: string;
  companyId!: string;
  companies?: Company[];
  salesOrder?: SalesResponse[];
  sales?: SalesResponse;
  pages: number[] = [];
  page = 1;
  pageSize = 10;
  startPage = 1;
  endPage = 10;
  from: string = "0";
  to: string = this.salesService.getCurrentDate();
  salesCode: string = "0";

  form = new FormGroup({
    companyId: new FormControl("", [Validators.required]),
    salesCode: new FormControl("", [Validators.required]),
    from: new FormControl("", [Validators.required]),
    to: new FormControl("", [Validators.required]),
  });

  @ViewChild("viewModal") viewModal: any;
  constructor(
    private salesService: SalesService,
    private messageService: MessageService,
    private toastService: ToastService,
    private storageService: StorageService,
    private keyService: KeyService,
    private authService: AuthService,
    private modalService: NgbModal,
    private viewCompanyService: ViewCompanyService
  ) {}

  ngOnInit() {
    this.busy = true;
    this.companyId = this.authService.getCompanyId;
    this.usertype = this.storageService.getData(this.keyService.USERTYPE_NAME);
    this.validate();
    this.busy = false;
  }

  validate() {
    if (this.usertype == "Company User" || this.usertype == "Company Admin") {
      this.getCompaniesByCompanyId(this.companyId);
      this.getAllSalesOrderByCompanyId(this.companyId);
    } else if (this.usertype == "POS Owner") {
      this.getAllCompanies();
      this.getAllSalesOrder();
    }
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

  getAllSalesOrderByCompanyId(companyId: string) {
    this.busy = true;

    // Check if form controls are modified, if not use initial values
    const salesCodeValue =
      this.form.controls.salesCode.dirty &&
      this.form.controls.salesCode.value !== null
        ? this.form.controls.salesCode.value
        : this.salesCode;

    const fromValue =
      this.form.controls.from.dirty && this.form.controls.from.value !== null
        ? this.form.controls.from.value
        : this.from;

    const toValue =
      this.form.controls.to.dirty && this.form.controls.to.value !== null
        ? this.form.controls.to.value
        : this.to;

    return lastValueFrom(
      this.salesService.getSalesOrderByCompany(
        companyId,
        salesCodeValue,
        this.page,
        this.pageSize,
        fromValue,
        toValue
      )
    )
      .then(
        (result: any) => {
          if (result && result.data) {
            if (Array.isArray(result.data)) {
              // Case: Array of SalesResponse objects
              this.salesOrder = result.data;
            }
          } else {
            if (this.salesOrder) {
              this.salesOrder.push(result);
            } else {
              // If this.salesOrder is not defined, initialize it as an empty array
              this.salesOrder = [result];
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

  getAllSalesOrder() {
    this.busy = true;
    return lastValueFrom(this.salesService.getOrder(this.page, this.pageSize))
      .then(
        (result) => {
          if (this.salesOrder?.length === 0) {
            this.salesOrder = result.data;
            this.pages = Array.from(
              { length: result.pages },
              (_, index) => index + 1
            );
          } else {
            this.salesOrder = [];
            this.salesOrder = result.data;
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

  ontoDateSelected(event: any): void {
    this.to = event.target.value;
  }

  onfromDateSelected(event: any): void {
    this.from = event.target.value;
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
    this.validate();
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
      this.validate();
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
      this.validate();
    }
  }

  setCurrentPage(page: number) {
    if (page >= 1 && page <= this.pages.length) {
      this.page = page;

      this.validate();
    }
  }

  view(sales: SalesResponse) {
    this.sales = sales;
    this.modalService
      .open(this.viewModal, { ariaLabelledBy: "viewModalLabel" })
      .result.then(
        (result) => {},
        (reason) => {}
      );
  }

  generateReport() {
    let companyId;
    this.busy = true;
    this.salesOrder = [];
    if (this.usertype == "POS Owner") {
      companyId = this.form.get("companyId")?.value!;
    } else {
      companyId = this.companyId;
    }
    this.getAllSalesOrderByCompanyId(companyId!);
  }

  exportExcel() {
    let filename = "sales_report.xlsx";

    // Check if this.salesOrder is defined and not null
    if (this.salesOrder && this.salesOrder.length > 0) {
      // Get the table data element
      let tableData = document.getElementById("table-data");

      // Get the table element from tableData
      let table = tableData?.querySelector("table");

      if (table) {
        let actionColumn = table.querySelector("th:last-child");
        if (actionColumn) {
          actionColumn.remove();
        }
        const wb: XSLX.WorkBook = XSLX.utils.book_new();

        // Create a worksheet for table-data directly from the table
        const salesWs: XSLX.WorkSheet = XSLX.utils.table_to_sheet(table);
        XSLX.utils.book_append_sheet(wb, salesWs, "table-data");

        // Loop through each sales entry to extract details
        this.salesOrder.forEach((sales, index) => {
          // Create a worksheet for sales details
          const detailsWs: XSLX.WorkSheet = XSLX.utils.aoa_to_sheet([
            ["Transaction ID", sales.transactionId],
            ["Sales Code", sales.salesCode],
            ["Restaurant Table", sales.restaurantTable],
            ["Description", sales.description],
            ["Company", sales.company?.name || ""], // Optional chaining and nullish coalescing
            ["Store", sales.store?.name || ""], // Optional chaining and nullish coalescing
            ["Customer", sales.customer?.name || ""], // Optional chaining and nullish coalescing
          ]);

          // Add product details to the worksheet
          const productData = sales.products.map((product) => [
            "Product Name: " + product.name,
            "Quantity: " + product.quantity,
            "Code: " + product.code,
            "Sales Price: " + product.salesPrice,
            "Total Amount: " + product.totalAmount,
          ]);
          XSLX.utils.sheet_add_aoa(detailsWs, productData, { origin: "A8" });

          // Add transaction details to the worksheet
          const transactionData = sales.transactions.map((transaction) => [
            "Transaction ID: " + transaction.transactionId,
            "Account Number: " + transaction.accNo,
            "Credit: " + transaction.credit,
            "Debit: " + transaction.debit,
            "Transfer Type: " + transaction.transType,
          ]);
          XSLX.utils.sheet_add_aoa(detailsWs, transactionData, {
            origin: `A${8 + sales.products.length + 2}`, // +2 for headers and empty row
          });

          // Append the details worksheet to the workbook
          XSLX.utils.book_append_sheet(
            wb,
            detailsWs,
            `Sales Details - ${sales.salesCode}` // Use index + 1 for sheet name to start from 1
          );
        });

        // Write the workbook to a file
        XSLX.writeFile(wb, filename);
      }
    }
  }
}
