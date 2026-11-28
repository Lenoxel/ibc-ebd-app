import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { AlertController, NavController } from '@ionic/angular';
import { StorageService } from '../storage/storage.service';
import { UserService } from '../user/user.service';
import { UtilService } from '../util/util.service';

import { AuthService } from './auth.service';

describe('AuthService', () => {
  let service: AuthService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        {
          provide: StorageService,
          useValue: { get: jasmine.createSpy().and.resolveTo(null) },
        },
        {
          provide: UtilService,
          useValue: {
            olderThan: jasmine.createSpy().and.returnValue(false),
            showToastController: jasmine.createSpy(),
          },
        },
        { provide: AlertController, useValue: { create: jasmine.createSpy() } },
        { provide: UserService, useValue: { saveUserDetails: jasmine.createSpy() } },
        { provide: NavController, useValue: { navigateRoot: jasmine.createSpy() } },
      ],
    });
    service = TestBed.inject(AuthService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
