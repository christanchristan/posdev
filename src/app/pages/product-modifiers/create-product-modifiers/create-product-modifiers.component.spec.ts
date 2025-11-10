import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CreateProductModifiersComponent } from './create-product-modifiers.component';

describe('CreateProductModifiersComponent', () => {
  let component: CreateProductModifiersComponent;
  let fixture: ComponentFixture<CreateProductModifiersComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [CreateProductModifiersComponent]
    });
    fixture = TestBed.createComponent(CreateProductModifiersComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
