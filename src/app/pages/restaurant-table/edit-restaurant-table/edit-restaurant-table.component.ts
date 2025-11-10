import { Component, OnInit } from "@angular/core";
import { StorageService } from "../../../service/storage.service";
import { KeyService } from "../../../service/key.service";
import { FormControl, FormGroup, Validators } from "@angular/forms";
import { RestaurantTableService } from "../restaurant-table.service";
import { RestaurantTable } from "../../../models/restaurant-table/restaurant-table.model";
import { ToastService } from "../../../service/toast.service";
import { MessageService } from "../../../service/message.service";
import { firstValueFrom, lastValueFrom } from "rxjs";
import { Location } from "@angular/common";
import { StoreService } from "../../store/store.service";
import { Store } from "../../../models/store/store.model";
import { SearchResult } from "../../../interfaces/search-result";
import { AuthService } from "../../../service/auth.service";

@Component({
  selector: "app-edit-restaurant-table",
  templateUrl: "./edit-restaurant-table.component.html",
  styleUrls: ["./edit-restaurant-table.component.css"],
})
export class EditRestaurantTableComponent implements OnInit {
  restaurantTable!: RestaurantTable;
  [x: string]: any;

  model!: RestaurantTable;
  userId!: string;
  companyId!: string;
  busy: boolean = true;
  stores?: Store[];
  pages: number[] = [];
  page = 1;
  pageSize = 20;
  storedUserType!: string;
  selectedStoreId!:string;
  form = new FormGroup({
    id: new FormControl("", [Validators.required]),
    name: new FormControl("", [Validators.required, Validators.minLength(3)]),
    storeId: new FormControl("", [Validators.required]),
  });

  constructor(
    private storeService: StoreService,
    private storageService: StorageService,
    private keyService: KeyService,
    private restaurantTableService: RestaurantTableService,
    private toastService: ToastService,
    private messageService: MessageService,
    private location: Location,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    this.busy = true;
    this.restaurantTable = this.storageService.getData(
      this.keyService.RESTAURANT_TABLE_KEY
    );
    this.companyId = this.authService.getCompanyId;
    this.storageService.deleteData(this.keyService.RESTAURANT_TABLE_KEY);
    this.userId = this.storageService.getData(this.keyService.USERID_KEY);
    this.storedUserType = this.storageService.getData(
      this.keyService.USERTYPE_NAME
    );
    this.populateData(this.restaurantTable);
    this.validateCalls();
    this.busy = false;
  }
  validateCalls(): void {
    this.busy = true;
    if (
      this.storedUserType == "POS Owner" &&
      this.restaurantTable &&
      this.restaurantTable.company &&
      this.restaurantTable.company.id
    ) {
      this.getStoresByCompanyId(this.restaurantTable.company.id);
    }
    if (this.storedUserType == "Company Admin" && this.companyId) {
      this.getStoresByCompanyId(this.companyId);
    }
  }

  public getStores(): Promise<any> {
    return firstValueFrom(
      this.storeService.getStores(this.page, this.pageSize)
    );
  }


  
  
  onStoreChange(event: any) {
    const storeId = event.target.value;
    this.selectedStoreId = storeId;
    
  }


  getAllStores(): void {
    this.busy = true;
    this.getStores()
      .then(
        (result: SearchResult) => {
          this.stores = result.data;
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

  edit(restaurantTable: RestaurantTable) {
    return lastValueFrom(this.restaurantTableService.edit(restaurantTable));
  }

  save() {
    this.busy = true;
    this.model = new RestaurantTable();
    this.model.id = this.form.get("id")!.value!;
    this.model.name = this.form.get("name")?.value!;
    this.model.userId = this.userId;
    this.model.storeId = this.selectedStoreId;
    this.model.companyId = this.restaurantTable.company.id;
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

  populateData(arg: RestaurantTable) {
    this.form.get("id")!.setValue(arg.id);
    this.form.get("name")?.setValue(arg.name);
    this.form.get("storeId")?.setValue(arg.store.id);
    this.selectedStoreId = arg.store.id;
  }

  goBack() {
    this.location.back();
  }
}
