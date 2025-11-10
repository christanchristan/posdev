import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EditProductModifiersComponent } from './edit-product-modifiers.component';

describe('EditProductModifiersComponent', () => {
  let component: EditProductModifiersComponent;
  let fixture: ComponentFixture<EditProductModifiersComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [EditProductModifiersComponent]
    });
    fixture = TestBed.createComponent(EditProductModifiersComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
