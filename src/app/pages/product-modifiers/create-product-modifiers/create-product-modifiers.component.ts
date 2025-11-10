import { Component, OnInit } from "@angular/core";
import { Location } from "@angular/common";

import { FormControl, FormGroup, Validators } from "@angular/forms";
import { lastValueFrom } from "rxjs";
import { ProductModifierService } from "../product-modifier.service";
import { StorageService } from "../../../service/storage.service";
import { KeyService } from "../../../service/key.service";
import { ToastService } from "../../../service/toast.service";
import { MessageService } from "../../../service/message.service";
import { ViewCompanyService } from "../../company/view-company/view_company.service";
import { Company } from "../../../models/company/company.model";
import { UserType } from "../../../models/usertypes/usertype.model";
import { AuthService } from "../../../service/auth.service";
import { ProductModifierCreate } from "../../../models/product-modifier/create_product_modifier.model";
import { ModifierService } from "../../modifier/modifier.service";
import { Modifier } from "../../../models/modifiers/modifiers.model";

@Component({
  selector: "app-create-product-modifiers",
  templateUrl: "./create-product-modifiers.component.html",
  styleUrls: ["./create-product-modifiers.component.css"],
})
export class CreateProductModifiersComponent implements OnInit {
  [x: string]: any;

  model: ProductModifierCreate = new ProductModifierCreate();
  number!: number;
  pages: number[] = [];
  page: number = 1;
  pageSize: number = 10;
  userId!: string;
  companyId!: string;
  storedUserType!: string;
  companies?: Company[];
  userTypes?: UserType[];
  modifiers?: Modifier[];
  busy: boolean = true;
  userType?: string;
  selectedModifierId!:string;
  selectedCompanyId!:string;

  form = new FormGroup({
    name: new FormControl("", [Validators.required, Validators.minLength(3)]),
    price: new FormControl(null, [
      Validators.required,
      Validators.pattern(/^\d*\.?\d*$/),
    ]),
    companyId: new FormControl("", [Validators.required]),
    modifierId: new FormControl("", [Validators.required]),
    userId: new FormControl("", [Validators.required]),
  });

  constructor(
    private productModifierService: ProductModifierService,
    private storageService: StorageService,
    private keyService: KeyService,
    private toastService: ToastService,
    private messageService: MessageService,
    private location: Location,
    private viewCompanyService: ViewCompanyService,
    private authService: AuthService,
    private modifierService: ModifierService
  ) {}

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
      this.getModifiersByCompanyId(this.companyId);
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


  onChangeModifier(event:any){
    const modifier = event.target.value;
    this.selectedModifierId = modifier;
  }
  
  onCompanyChange(event:any){
    const company = event.target.value;
    this.selectedCompanyId = company;
    if(company){
      this.getModifiersByCompanyId(company);
    }
  }

  create(productModifier: ProductModifierCreate) {
    return lastValueFrom(this.productModifierService.create(productModifier));
  }

  save() {
    this.busy = true;

    this.model.name = this.form.get("name")!.value!;
    this.model.modifierId = this.selectedModifierId;
    //this.model.price = this.form.get("price")?.value!;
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
