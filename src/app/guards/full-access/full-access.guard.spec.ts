import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { BehaviorSubject } from 'rxjs';
import { AuthService } from 'src/app/services/auth/auth.service';

import { FullAccessGuard } from './full-access.guard';

describe('FullAccessGuard', () => {
  let guard: FullAccessGuard;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        {
          provide: AuthService,
          useValue: { $user: new BehaviorSubject(null) },
        },
        { provide: Router, useValue: { navigateByUrl: jasmine.createSpy() } },
      ],
    });
    guard = TestBed.inject(FullAccessGuard);
  });

  it('should be created', () => {
    expect(guard).toBeTruthy();
  });
});
