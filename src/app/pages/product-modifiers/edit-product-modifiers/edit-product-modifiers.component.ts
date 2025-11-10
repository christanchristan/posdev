import { Component } from "@angular/core";
import { StorageService } from "../../../service/storage.service";
import { KeyService } from "../../../service/key.service";
import { FormControl, FormGroup, Validators } from "@angular/forms";
import { ProductModifierService } from "../product-modifier.service";
import { ToastService } from "../../../service/toast.service";
import { MessageService } from "../../../service/message.service";
import { lastValueFrom } from "rxjs";
import { Location } from "@angular/common";
import { Modifier } from "../../../models/modifiers/modifiers.model";
import { ModifierService } from "../../modifier/modifier.service";
import { ProductModifier } from "../../../models/product-modifier/product_modifier.model";
import { AuthService } from "../../../service/auth.service";

@Component({
  selector: "app-edit-product-modifiers",
  templateUrl: "./edit-product-modifiers.component.html",
  styleUrls: ["./edit-product-modifiers.component.css"],
})
export class EditProductModifiersComponent {
  modifier!: Modifier;
  productModifier!: ProductModifier;
  [x: string]: any;
  modifiers?: Modifier[];
  pages: number[] = [];
  page: number = 1;
  pageSize: number = 10;

  model!: ProductModifier;
  code!: string;
  number!: number;
  userId!: string;
  busy: boolean = true;
  companyId!: string;
  selectedModifierId!:string;
  productModifierId!:string;

  form = new FormGroup({
    id: new FormControl("", [Validators.required]),
    name: new FormControl("", [Validators.required, Validators.minLength(3)]),
    price: new FormControl(0, [
      Validators.required,
      Validators.pattern(/^\d*\.?\d*$/),
    ]),
    companyId: new FormControl("", [Validators.required]),
    modifierId: new FormControl("", [Validators.required]),
    userId: new FormControl("", [Validators.required]),
  });

  constructor(
    private storageService: StorageService,
    private keyService: KeyService,
    private modifierService: ModifierService,
    private toastService: ToastService,
    private messageService: MessageService,
    private location: Location,
    private productModifierService: ProductModifierService,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    this.busy = true;
    this.companyId = this.authService.getCompanyId;
    this.productModifier = this.storageService.getData(
      this.keyService.PRODUCT_MODIFIER_KEY
    );
    this.storageService.deleteData(this.keyService.PRODUCT_MODIFIER_KEY);
    this.userId = this.storageService.getData(this.keyService.USERID_KEY);
    this.getModifiersByCompanyId(this.companyId);
    this.populateData(this.productModifier);
    this.busy = false;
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

  populateData(arg: ProductModifier) {
    this.productModifierId = arg.id;
    this.form.get("id")!.setValue(arg.id);
    this.form.get("name")?.setValue(arg.name);
    this.form.get("modifierId")?.setValue(arg.modifierId);
    this.selectedModifierId = arg.modifierId;
    this.form.get("price")?.setValue(arg.price);
  }

  edit(productModifier: ProductModifier) {
    return lastValueFrom(this.productModifierService.edit(productModifier));
  }

  onChangeModifier(event:any){
    const modifier = event.target.value;
    this.selectedModifierId = modifier;
  }
  

  save() {
    this.busy = true;

    this.model = new ProductModifier();

    // this.model.id = this.productModifier.id;
    this.model.id =   this.productModifierId;
    this.model.name = this.form.get("name")?.value!;
    this.model.price = this.form.get("price")?.value!;
    this.model.modifierId = this.selectedModifierId;
    this.model.userId = this.productModifier.company.id!;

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

  goBack() {
    this.location.back();
  }
}
