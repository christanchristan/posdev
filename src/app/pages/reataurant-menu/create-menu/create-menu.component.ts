import { Component } from "@angular/core";

import {
  FormArray,
  FormBuilder,
  FormControl,
  FormGroup,
  Validators,
} from "@angular/forms";
import { lastValueFrom, take } from "rxjs";
import { RestaurantMenuService } from "../restaurant-menu.service";
import { StorageService } from "../../../service/storage.service";
import { KeyService } from "../../../service/key.service";
import { ToastService } from "../../../service/toast.service";
import { MessageService } from "../../../service/message.service";
import { ProductCreate } from "../../../models/product/product-create.model";
import { AllUnitService } from "../../unit/unit.service";
import { ListOfUnits } from "../../../models/units/units_list.model";
import { SearchResult } from "../../../interfaces/search-result";
import { firstValueFrom } from "rxjs";
import { CategoryService } from "../../category/category.service";
import { Category } from "../../../models/category/category.model";
import { Location } from "@angular/common";
import { ViewCompanyService } from "../../company/view-company/view_company.service";
import { Company } from "../../../models/company/company.model";
import { AuthService } from "../../../service/auth.service";
import { Modifier } from "../../../models/modifiers/modifiers.model";
import { ModifierService } from "../../modifier/modifier.service";
import { ProductModifierService } from "../../product-modifiers/product-modifier.service";
import { ProductModifier } from "../../../models/product-modifier/product_modifier.model";
import { ModifiersProduct } from "../../../models/restaurant-menu/product-modifiers.model";
import { StoreService } from "../../store/store.service";
import { Store } from "../../../models/store/store.model";

@Component({
  selector: "app-create-menu",
  templateUrl: "./create-menu.component.html",
  styleUrls: ["./create-menu.component.css"],
})
export class CreateMenuComponent {
  productCreate: ProductCreate = new ProductCreate();
  [x: string]: any;

  model!: ProductCreate;
  fileName?: string;
  file!: File;
  userId!: string;
  companyId!: string;
  storedUserType!: string;
  busy: boolean = true;
  unitsData!: ListOfUnits[];
  categoriesData!: Category[];
  companies?: Company[];
  page = 1;
  pageSize = 10;
  pages: number[] = [];
  modifiersList?: Modifier[];
  productModifiers!: ProductModifier[];
  stores?: Store[];
  selectedCompanyId!: string;
  isDropdownOpen = false;

  form = new FormGroup({
    name: new FormControl("", [Validators.required, Validators.minLength(3)]),
    price: new FormControl("", [Validators.required]),
    description: new FormControl("", [
      Validators.required,
      Validators.maxLength(255),
    ]),
    avatar: new FormControl("", [Validators.required]),
    unitId: new FormControl("", [Validators.required]),
    companyId: new FormControl("", [Validators.required]),
    categoryId: new FormControl("", [Validators.required]),
    storeId: new FormControl([], [Validators.required]), // Note: storeId as array of strings
    isAvailable: new FormControl(true, [Validators.required]),
    modifiers: this.fb.array([]),
  });

  constructor(
    private storageService: StorageService,
    private keyService: KeyService,
    private toastService: ToastService,
    private messageService: MessageService,
    private unitService: AllUnitService,
    private categoryService: CategoryService,
    private location: Location,
    private viewCompanyService: ViewCompanyService,
    private authService: AuthService,
    private modifierService: ModifierService,
    private fb: FormBuilder,
    private productModifierService: ProductModifierService,
    private storeService: StoreService,
    private restaurantMenuService: RestaurantMenuService
  ) { }
  ngOnInit(): void {
    this.busy = true;
    this.userId = this.storageService.getData(this.keyService.USERID_KEY);
    this.companyId = this.authService.getCompanyId;
    this.storedUserType = this.storageService.getData(
      this.keyService.USERTYPE_NAME
    );
    this.busy = false;
    this.validateCalls();
  }

  toggleDropdown() {
    this.isDropdownOpen = !this.isDropdownOpen;
  }



  onCheckboxChange(event: any) {
    const control = this.form.get("storeId") as FormControl;
    let selectedValues = control.value || [];
    
    if (event.target.checked) {
      // Add the checked value if it's not already in the array
      if (!selectedValues.includes(event.target.value)) {
        selectedValues.push(event.target.value);
      }
    } else {
      // Remove the unchecked value
      const index = selectedValues.indexOf(event.target.value);
      if (index > -1) {
        selectedValues.splice(index, 1);
      }
    }
    
    control.setValue(selectedValues);
  }
  

  validateCalls() {
    this.busy = true;
    if (this.storedUserType == "POS Owner") {
      this.getAllComapnies();
      // this.getCategoriesList();
      // this.getAllModifiers();
      // this.getStoresList();
    }
    if (this.storedUserType == "Company Admin") {
      this.getCompaniesByCompanyId(this.companyId);
      this.getCategoriesByCompanyId(this.companyId);
      // this.getModifiersByCompanyId(this.companyId);
      this.getProductModifiersByCompany(this.companyId);
      this.getStoresByCompanyId(this.companyId);
    }
  }

  onCompanyChange(event: any) {
    this.selectedCompanyId = event.target.value;
    if (this.selectedCompanyId) {
      this.getCategoriesByCompanyId(this.selectedCompanyId);
      this.getModifiersByCompanyId(this.selectedCompanyId);
      this.getStoresByCompanyId(this.selectedCompanyId);
    }
  }

  onModifierChange(event: any): void {
    const modifierId = event.target.value;
    if (modifierId) {

      this.getProductModifiersByModifier(this.selectedCompanyId, modifierId);
    }
  }

  getProductModifiersByCompany(companyId: string) {
    this.busy = true;
    this.productModifierService
      .getProductModifierByCompanyId(companyId, this.page, this.pageSize)
      .pipe(take(1))
      .subscribe(
        (response: any) => {
          this.productModifiers = response.data;
        },
        (error) => {
          this.toastService.error(this.messageService.serverError);
        },
        () => {
          this.busy = false;
        }
      );
  }

  getProductModifiersByModifier(companyId: string, modifierId: string) {
    this.busy = true;
    return lastValueFrom(
      this.productModifierService.getProductByModifierId(companyId, modifierId)
    )
      .then(
        (result) => {
          if (this.productModifiers?.length === 0) {
            this.productModifiers = result.option;
          } else {
            this.productModifiers = [];
            this.productModifiers = result.option;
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

  getStoresList(): void {
    this.busy = true;
    this.getStores()
      .then(
        (result: SearchResult) => {
          if (this.stores?.length === 0) {
            this.stores = result.data;
          } else {
            this.stores = [];
            this.stores = result.data;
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
          this.stores = result.data;
        },
        (error) => { }
      )
      .catch((error) => { })
      .finally(() => {
        this.busy = false;
      });
  }

  get modifiers() {
    return this.form.get("modifiers") as FormArray;
  }

  setProducts(modifiers: ModifiersProduct[]) {
    const modifiersFormArray = this.fb.array(
      modifiers.map((modifier) =>
        this.fb.group({
          productModifierId: [modifier.productModifierId, Validators.required],
          price: [modifier.price, Validators.required],
        })
      )
    );

    // Use type assertion to satisfy TypeScript
    (this.form.controls["modifiers"] as FormArray).clear();
    modifiersFormArray.controls.forEach((control) => {
      (this.form.controls["modifiers"] as FormArray).push(control);
    });
  }

  addModifiers() {
    this.modifiers.push(
      this.fb.group({
        productModifierId: ["", Validators.required],
        price: ["", Validators.required],
      })
    );
  }

  removeModifiers(index: number) {
    this.modifiers.removeAt(index);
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
          if (this.modifiersList?.length === 0) {
            this.modifiersList = result.data;
            this.pages = Array.from(
              { length: result.pages },
              (_, index) => index + 1
            );
          } else {
            this.modifiersList = [];
            this.modifiersList = result.data;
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

  public getModifier(): Promise<any> {
    return firstValueFrom(
      this.modifierService.getModifier(this.page, this.pageSize)
    );
  }

  getAllModifiers(): void {
    this.busy = true;
    this.getModifier()
      .then(
        (result: SearchResult) => {
          if (this.modifiersList?.length === 0) {
            this.modifiersList = result.data;
            this.pages = Array.from(
              { length: result.pages },
              (_, index) => index + 1
            );
          } else {
            this.modifiersList = [];
            this.modifiersList = result.data;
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

  getCategoriesByCompanyId(companyId: string) {
    return lastValueFrom(
      this.categoryService.getCategoriesbyCompany(
        this.page,
        this.pageSize,
        companyId
      )
    )
      .then(
        (result) => {
          this.categoriesData = result.data;
        },
        (error) => {
          this.toastService.error(this.messageService.serverError);
        }
      )
      .catch((error) => {
        this.toastService.error(this.messageService.serverError);
      });
  }

  public getUnits(): Promise<any> {
    return firstValueFrom(this.unitService.getUnits(this.page, this.pageSize));
  }

  public getCategories(): Promise<any> {
    return firstValueFrom(
      this.categoryService.getCategories(this.page, this.pageSize)
    );
  }

  getCategoriesList(): void {
    this.busy = true;
    this.getCategories()
      .then(
        (result: SearchResult) => {
          this.categoriesData = result.data;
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

  getFile(event: any) {
    this.fileName = event.target.files[0].name;
    this.file = event.target.files[0];
  }

  create(product: ProductCreate) {
    return lastValueFrom(this.restaurantMenuService.create(product));
  }




  save() {
    this.busy = true;
    const unitValue = `${this.form.get("unitId")?.value}`;
    const categoryValue = `${this.form.get("categoryId")?.value}`;
    const storeValues = this.form.get("storeId")?.value as string[];
    this.model = new ProductCreate();
    this.model.categoryId = categoryValue;
    this.model.stores = storeValues.map((storeId) => ({ storeId })); // Transform array of strings to array of objects with storeId
    this.model.avatar = this.fileName ? this.fileName.replace(/\s+/g, "") : "";
    this.model.userId = this.userId;
    this.model.name = this.form.get("name")?.value!;
    this.model.price = Number(this.form.get("price")?.value!);
    this.model.description = `${this.form.get("description")?.value}`;
    this.model.isAvailable = this.form.get("isAvailable")!.value!;

    const modifiersFormArray = this.form.get("modifiers") as FormArray;

    const modifiersArray: any[] = [];
    modifiersFormArray.controls.forEach((productControl) => {
      const modifier: any = {
        productModifierId: productControl.get("productModifierId")?.value,
        price: +productControl.get("price")?.value,
      };
      modifiersArray.push(modifier);
    });

    this.model.modifiers = modifiersArray;
    if (this.model.modifiers.length === 0) {
      this.toastService.error("Select at least one Modifier");
      this.busy = false;
      return;
    }

    this.create(this.model)
      .then(
        (result) => {
          if (this.model.avatar !== "") {
            this.uploadAvatar(this.file)
              .then(
                (res) => { },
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
          this.form.reset();
          this.location.back();
          this.toastService.success("Success");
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

  uploadAvatar(file: File) {
    return lastValueFrom(this.restaurantMenuService.uploadImage(file));
  }

  goBack() {
    this.location.back();
  }
}
