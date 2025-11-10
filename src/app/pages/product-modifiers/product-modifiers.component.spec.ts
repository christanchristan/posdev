import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ProductModifiersComponent } from './product-modifiers.component';

describe('ProductModifiersComponent', () => {
  let component: ProductModifiersComponent;
  let fixture: ComponentFixture<ProductModifiersComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [ProductModifiersComponent]
    });
    fixture = TestBed.createComponent(ProductModifiersComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
