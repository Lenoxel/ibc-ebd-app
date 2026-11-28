import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';

import { EbdService } from './ebd.service';

describe('EbdService', () => {
  let service: EbdService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
    });
    service = TestBed.inject(EbdService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
