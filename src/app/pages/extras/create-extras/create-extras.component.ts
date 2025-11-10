import { Component, OnInit } from "@angular/core";
import { Location } from "@angular/common";

import { CreateExtras } from "../../../models/extras/create-extras.model";
import { FormControl, FormGroup, Validators } from "@angular/forms";
import { firstValueFrom, lastValueFrom } from "rxjs";
import { StoreService } from "../../store/store.service";
import { Store } from "../../../models/store/store.model";
import { Company } from "../../../models/company/company.model";
import { ViewCompanyService } from "../../company/view-company/view_company.service";
import { StorageService } from "../../../service/storage.service";
import { KeyService } from "../../../service/key.service";
import { ToastService } from "../../../service/toast.service";
import { MessageService } from "../../../service/message.service";
import { UserType } from "../../../models/usertypes/usertype.model";
import { AuthService } from "../../../service/auth.service";
import { ExtrasServiceService } from "../extras-service.service";
import { SearchResult } from "../../../interfaces/search-result";

@Component({
  selector: 'app-create-extras',
  templateUrl: './create-extras.component.html',
  styleUrls: ['./create-extras.component.css']
})
export class CreateExtrasComponent implements OnInit {
  [x: string]: any;

  model: CreateExtras = new CreateExtras();

  pages: number[] = [];
  page: number = 1;
  pageSize: number = 10;
  userId!: string;
  companyId!: string;
  storeId!: string;
  storedUserType!: string;
  companies?: Company[];
  stores?: Store[];
  userTypes?: UserType[];
  busy: boolean = true;
  userType?: string;
  companyIdSelected!: string;
  selectedstoreId!:string;

  form = new FormGroup({
    name: new FormControl("", [Validators.required, Validators.minLength(3)]),
    price: new FormControl(0, [Validators.required]),
    storeId: new FormControl("", [Validators.required]),
  });

  constructor(
    private storeService: StoreService,
    private storageService: StorageService,
    private keyService: KeyService,
    private toastService: ToastService,
    private messageService: MessageService,
    private location: Location,
    private viewCompanyService: ViewCompanyService,
    private authService: AuthService,
    private extrasService: ExtrasServiceService
  ) {}
  ngOnInit(): void {
    this.busy = true;
    this.userId = this.storageService.getData(this.keyService.USERID_KEY);
    this.companyId = this.authService.getCompanyId;
    this.storeId = this.storageService.getData(this.keyService.STORE_ID);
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

  getStoresByCompanyId(companyId: string) {
    this.busy = true;
    return lastValueFrom(
      this.storeService.getStoresByCompanyId(
        companyId,
        this.page,
        this.pageSize
      )
    )
      .then(
        (result) => {
          if (this.stores?.length === 0) {
            this.stores = result.data;
            this.pages = Array.from(
              { length: result.pages },
              (_, index) => index + 1
            );
          } else {
            this.stores = [];
            this.stores = result.data;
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

  public getStores(): Promise<any> {
    return firstValueFrom(
      this.storeService.getStores(this.page, this.pageSize)
    );
  }

  getAllStores(): void {
    this.busy = true;
    this.getStores()
      .then(
        (result: SearchResult) => {
          if (this.stores?.length === 0) {
            this.stores = result.data;
            this.pages = Array.from(
              { length: result.pages },
              (_, index) => index + 1
            );
          } else {
            this.stores = [];
            this.stores = result.data;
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

  onCompanySelected(event: any)
  {
    this.companyIdSelected = event.target.value;
    if(this.companyIdSelected) {
      this.getStoresByCompanyId(this.companyIdSelected);
    }
  }

  onStoreSelect(event:any){
    this.selectedstoreId = event.target.value;

  }
  
  create(extra: CreateExtras) {
    return lastValueFrom(this.extrasService.create(extra));
  }

  save() {
    this.busy = true;
    this.model.name = this.form.get('name')?.value!;
    this.model.price = this.form.get('price')?.value!;
    this.model.userId = this.userId;
    this.model.storeId = this.selectedstoreId;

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