import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SalesByCompanyComponent } from './sales-by-company.component';

describe('SalesByCompanyComponent', () => {
  let component: SalesByCompanyComponent;
  let fixture: ComponentFixture<SalesByCompanyComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [SalesByCompanyComponent]
    });
    fixture = TestBed.createComponent(SalesByCompanyComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
