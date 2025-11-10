import { Component, OnInit } from "@angular/core";
import { Location } from "@angular/common";

import { FormControl, FormGroup, Validators } from "@angular/forms";
import { lastValueFrom } from "rxjs";
import { ModifierService } from "../modifier.service";
import { StorageService } from "../../../service/storage.service";
import { KeyService } from "../../../service/key.service";
import { ToastService } from "../../../service/toast.service";
import { MessageService } from "../../../service/message.service";
import { ViewCompanyService } from "../../company/view-company/view_company.service";
import { Company } from "../../../models/company/company.model";
import { UserType } from "../../../models/usertypes/usertype.model";
import { AuthService } from "../../../service/auth.service";
import { ModifierCreate } from "../../../models/modifiers/create_modifiers.model";

@Component({
  selector: "app-create-modifier",
  templateUrl: "./create-modifier.component.html",
  styleUrls: ["./create-modifier.component.css"],
})
export class CreateModifierComponent implements OnInit {
  [x: string]: any;

  model: ModifierCreate = new ModifierCreate();
  number!: number;
  pages: number[] = [];
  page: number = 1;
  pageSize: number = 10;
  userId!: string;
  companyId!: string;
  storedUserType!: string;
  companies?: Company[];
  userTypes?: UserType[];
  busy: boolean = true;
  userType?: string;
  selectedCompany!: string;




  form = new FormGroup({
    name: new FormControl("", [Validators.required, Validators.minLength(3)]),
    companyId: new FormControl("", [Validators.required]),
    userId: new FormControl("", [Validators.required]),
  });

  constructor(
    private modifierService: ModifierService,
    private storageService: StorageService,
    private keyService: KeyService,
    private toastService: ToastService,
    private messageService: MessageService,
    private location: Location,
    private viewCompanyService: ViewCompanyService,
    private authService: AuthService
  ) { }

  ngOnInit(): void {
    this.busy = true;
    this.userId = this.storageService.getData(this.keyService.USERID_KEY);
    this.companyId = this.authService.getCompanyId;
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
      this.getCompaniesByCompanyId(this.companyId);
    }
  }

  onCompanyChange(event: any) {
    const company = event.target.value;
    this.selectedCompany = company;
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

  create(modifier: ModifierCreate) {
    return lastValueFrom(this.modifierService.create(modifier));
  }

  save() {
    this.busy = true;

    this.model.name = this.form.get("name")!.value!;
    this.model.companyId = this.selectedCompany;
    this.model.userId = this.userId;

    this.create(this.model)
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
