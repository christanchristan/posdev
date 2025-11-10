import { Component, OnInit } from "@angular/core";
import { FormControl, Validators, FormGroup } from "@angular/forms";
import { TaxModel } from "../../../models/tax/taxs.model";
import { StorageService } from "../../../service/storage.service";
import { KeyService } from "../../../service/key.service";
import { ToastService } from "../../../service/toast.service";
import { MessageService } from "../../../service/message.service";
import { CreateTaxService } from "./create_tax.service";
import { Location } from "@angular/common";
import { lastValueFrom } from "rxjs";
import { Company } from "../../../models/company/company.model";
import { AuthService } from "../../../service/auth.service";
import { ViewCompanyService } from "../../company/view-company/view_company.service";

@Component({
  selector: "app-create-tax",
  templateUrl: "./create-tax.component.html",
  styleUrls: ["./create-tax.component.css"],
})
export class CreateTaxComponent implements OnInit {
  busy: boolean = true;
  userId!: string;
  tax: TaxModel = new TaxModel({});
  companies?: Company[];
  companyId!: string;
  storedUserType!: string;
  page: number = 1;
  pageSize: number = 10;
  pages: number[] = [];

  selectedCompanyId!: string;

  onCompanyChange(event: any) {
    const companyId = event.target.value;
    this.selectedCompanyId = companyId;

  }
  form = new FormGroup({
    companyId: new FormControl("", [Validators.required]),
    tax: new FormControl("", [Validators.required, Validators.minLength(3)]),
    rate: new FormControl(0, [Validators.required]),
    description: new FormControl("", [Validators.required]),
  });

  constructor(
    private apiService: CreateTaxService,
    private toastService: ToastService,
    private location: Location,
    private keyService: KeyService,
    private storageService: StorageService,
    private messageService: MessageService,
    private authService: AuthService,
    private viewCompanyService: ViewCompanyService
  ) {}

  ngOnInit(): void {
    this.busy = true;
    this.companyId = this.authService.getCompanyId;
    this.storedUserType = this.storageService.getData(
      this.keyService.USERTYPE_NAME
    );
    this.userId = this.storageService.getData(this.keyService.USERID_KEY);
    this.validateCalls();
    this.busy = false;
  }

  validateCalls() {
    this.busy = true;
    if (this.storedUserType == "POS Owner") {
      this.getAllComapnies();
    }
    if (this.storedUserType == "Company Admin") {
      this.getCompaniesByCompanyId(this.companyId);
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

  create(tax: TaxModel) {
    return lastValueFrom(this.apiService.saveTax(tax));
  }

  onSubmit() {
    this.busy = true;
    this.tax.name = this.form.get("tax")?.value!;
    this.tax.userId = this.userId;
    this.tax.description = this.form.get("description")?.value!;
    this.tax.rate = this.form.get("rate")?.value!;
    this.tax.companyId = this.selectedCompanyId;

    this.create(this.tax)
      .then(
        (result) => {
          this.toastService.success("Success");
          this.form.reset();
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

  goBack() {
    this.location.back();
  }
}
