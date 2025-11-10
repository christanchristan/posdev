import { TestBed } from '@angular/core/testing';

import { ProductModifierService } from './product-modifier.service';

describe('ProductModifierService', () => {
  let service: ProductModifierService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(ProductModifierService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
