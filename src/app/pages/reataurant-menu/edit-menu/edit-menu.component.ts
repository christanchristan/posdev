import { Component, OnInit } from "@angular/core";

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
import { ModifiersProduct } from "../../../models/restaurant-menu/product-modifiers.model";
import { StoreService } from "../../store/store.service";
import { Store } from "../../../models/store/store.model";
import { RestaurantMenu } from "../../../models/restaurant-menu/restaurant-menu.model";
import { ProductModifier } from "../../../models/product-modifier/product_modifier.model";
import { RestaurantMenuUpdate } from '../../../models/restaurant-menu/restaurant-menu-update.model';

@Component({
  selector: "app-edit-menu",
  templateUrl: "./edit-menu.component.html",
  styleUrls: ["./edit-menu.component.css"],
})
export class EditMenuComponent implements OnInit {
  restaurantMenu!: RestaurantMenu;
  [x: string]: any;

  model!: RestaurantMenuUpdate;
  number!: number;
  fileName?: string;
  file!: File;
  userId!: string;
  companyId!: string;
  imgUrl!: string;
  busy: boolean = true;
  unitsData!: ListOfUnits[];
  categoriesData!: Category[];
  page = 1;
  pageSize = 10;
  pages: number[] = [];
  companies?: Company[];
  storedUserType!: string;
  modifier!: ModifiersProduct[];
  stores?: Store[];
  modifiersList?: Modifier[];
  productModifiers?: ProductModifier[];
  isDropdownOpen = false;
  storeIds: string[] = [];

  form = new FormGroup({
    id: new FormControl("", [Validators.required]),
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
    storeId: new FormControl<string[]>([], [Validators.required]),
    isAvailable: new FormControl(true, [Validators.required]),
    modifiers: this.fb.array([]),
  });

  constructor(
    private storageService: StorageService,
    private keyService: KeyService,
    private toastService: ToastService,
    private messageService: MessageService,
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
    this.restaurantMenu = this.storageService.getData(
      this.keyService.RESTAURANT_MENU_KEY
    );
    this.imgUrl = this.restaurantMenuService.getRestaurantMenuImage();
    this.userId = this.storageService.getData(this.keyService.USERID_KEY);
    this.companyId = this.authService.getCompanyId;
    this.storedUserType = this.storageService.getData(
      this.keyService.USERTYPE_NAME
    );

    this.validateCalls();
    this.populateData(this.restaurantMenu);
    this.busy = false;
  }

  toggleDropdown() {
    this.isDropdownOpen = !this.isDropdownOpen;
  }

  // isStoreSelected(storeId: string): boolean {
  //   for (let i = 0; i < this.storeIds.length; i++) {
  //     if (this.storeIds[i] === storeId) {
  //       return true;
  //     }
  //   }
  //   return false;
  //   // Return false if no matching storeId is found
  // }
  isStoreSelected(storeId: string): boolean {
    const isSelected =
      this.storeIds.length > 0 && this.storeIds.includes(storeId);
    return isSelected;
  }

  onCheckboxChange(event: any) {
    const control = this.form.get("storeId") as FormControl;
    const selectedValues = control.value || [];
    if (event.target.checked) {
      // Add the checked value
      selectedValues.push(event.target.value);
    } else {
      // Remove the unchecked value
      const index = selectedValues.indexOf(event.target.value);
      if (index > -1) {
        selectedValues.splice(index, 1);
      }
    }
    control.setValue(selectedValues);
  }

  async validateCalls() {
    this.busy = true;
    if (this.storedUserType == "POS Owner") {
      this.getCategoriesByCompanyId(this.restaurantMenu.companyId);
      this.getModifiersByCompanyId(this.restaurantMenu.companyId);
      this.getStoresByCompanyId(this.restaurantMenu.companyId);
      this.getProductModifiersByCompany(this.restaurantMenu.companyId);
    }
    if (this.storedUserType == "Company Admin") {
      this.getCompaniesByCompanyId(this.companyId);
      this.getCategoriesByCompanyId(this.companyId);
      this.getModifiersByCompanyId(this.companyId);
      this.getProductModifiersByCompany(this.companyId);
      await this.getStoresByCompanyId(this.companyId);
    }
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

  public getStores(): Promise<any> {
    return firstValueFrom(
      this.storeService.getStores(this.page, this.pageSize)
    );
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
    this.busy = true;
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
        (error) => { }
      )
      .catch((error) => { })
      .finally(() => {
        this.busy = false;
      });
  }

  getFile(event: any) {
    this.fileName = event.target.files[0].name;
    this.file = event.target.files[0];
  }

  uploadAvatar(file: File) {
    return lastValueFrom(this.restaurantMenuService.uploadImage(file));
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

  populateData(arg: RestaurantMenu) {
    this.form.get("id")!.setValue(arg.id);
    this.form.get("name")?.setValue(arg.name);
    this.form.get("price")?.setValue(arg.price.toString());
    this.form.get("description")?.setValue(arg.description);
    arg.stores.map((store) => this.storeIds.push(store.id));

    const control = this.form.get("storeId") as FormControl;
    control.setValue(this.storeIds);

    this.form.get("categoryId")?.setValue(arg.categoryId);
    this.form.get("isAvailable")?.setValue(arg.isAvailable);

    this.fileName = arg.avatar;




    const restaurantMenuArray = this.form.get("modifiers") as FormArray;
    restaurantMenuArray.clear();

    arg.modifiers.forEach((modifier) => {
      restaurantMenuArray.push(
        this.fb.group({
          productModifierId: modifier.id,
          price: modifier.price,
        })
      );
    });
  }

  goBack() {
    this.location.back();
  }

  edit(reataurantMenu: RestaurantMenuUpdate) {
    return lastValueFrom(this.restaurantMenuService.edit(reataurantMenu));
  }

  save() {
    this.busy = true;
    const categoryValue = `${this.form.get("categoryId")?.value}`;
    const storeValues = this.form.get("storeId")?.value as string[];


    this.model = this.model || {};
    this.model.id = this.form.get("id")?.value!;
    this.model.categoryId = categoryValue;
    this.model.stores = storeValues.map((storeId) => ({ storeId }));
    this.model.userId = this.userId;
    this.model.avatar = this.fileName ? this.fileName.replace(/\s+/g, "") : "";
    this.model.name = this.form.get("name")?.value!;
    this.model.price = Number(this.form.get("price")?.value!);
    this.model.description = `${this.form.get("description")?.value}`;
    this.model.isAvailable = this.form.get("isAvailable")!.value!;

    const modifiersFormArray = this.form.get("modifiers") as FormArray;

    // Create an array to store Modifier objects
    const modifiersArray: any[] = [];

    // Iterate over each Modifier in the Modifier form array
    modifiersFormArray.controls.forEach((productControl) => {
      // Create a Modifier object and populate it with form values
      const modifier: any = {
        productModifierId: productControl.get("productModifierId")?.value,
        price: +productControl.get("price")?.value,
      };

      // Push the product object to the Modifier
      modifiersArray.push(modifier);
    });

    // Assign the Modifier to the model
    this.model.modifiers = modifiersArray;
    if (this.model.modifiers.length == 0) {
      this.toastService.error("Select Atlist One Modifier");
      this.busy = false;
      return;
    }
    this.edit(this.model)
      .then(
        (result) => {
          if (this.model.avatar !== this.restaurantMenu.avatar) {
            this.uploadAvatar(this.file).then((res) => { });
          }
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
}
