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
import { Extras } from "../../../models/extras/extras.model";

@Component({
  selector: "app-edit-extras",
  templateUrl: "./edit-extras.component.html",
  styleUrls: ["./edit-extras.component.css"],
})
export class EditExtrasComponent {
  [x: string]: any;

  model!: Extras;
  extras!: Extras;

  pages: number[] = [];
  page: number = 1;
  pageSize: number = 10;
  userId!: string;
  companyId!: string;
  storeId!: string;
  storedUserType!: string;
  companies?: Company[];
  stores?: Store[];
  busy: boolean = true;
  companyIdSelected!: string;
  selectedstoreId!:string;
 

  form = new FormGroup({
    id: new FormControl("", [Validators.required]),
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
    this.companyId = this.authService.getCompanyId;
    this.extras = this.storageService.getData(this.keyService.EXTRAS_KEY);
    this.storageService.deleteData(this.keyService.EXTRAS_KEY);
    this.userId = this.storageService.getData(this.keyService.USERID_KEY);
    this.storedUserType = this.storageService.getData(
      this.keyService.USERTYPE_NAME
    );
    this.validateCalls();
    this.populateData(this.extras);
    this.busy = false;
  }

  validateCalls() {
    this.busy = true;
    if (this.storedUserType == "POS Owner") {
      this.getStoresByCompanyId(this.extras.companyId);
    }
    if (
      this.storedUserType == "Company Admin" ||
      this.storedUserType == "Company User"
    ) {
      this.getStoresByCompanyId(this.extras.companyId);
    }
  }

  onStoreSelect(event:any){
    this.selectedstoreId = event.target.value;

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

  onCompanySelected(event: any) {
    this.companyIdSelected = event.target.value;
    if (this.companyIdSelected) {
      this.getStoresByCompanyId(this.companyIdSelected);
    }
  }

  edit(extras: Extras) {
    return lastValueFrom(this.extrasService.edit(extras));
  }

  save() {
    this.busy = true;
    this.model = new Extras();
    this.model.storeId = this.selectedstoreId;
    this.model.userId = this.userId;
    this.model.name = this.form.get("name")?.value!;
    this.model.id = this.form.get("id")?.value!;
    this.model.price = this.form.get("price")?.value!;

    this.edit(this.model)
      .then(
        (result) => {
          this.toastService.success("Success");
          this.location.back();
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

  populateData(arg: Extras) {
    this.form.get("id")!.setValue(arg.id);
    this.form.get("name")?.setValue(arg.name);
    this.form.get("price")!.setValue(arg.price);
    this.form.get("storeId")!.setValue(arg.storeId);
    this.selectedstoreId = arg.storeId;
  }

  goBack() {
    this.location.back();
  }
}
