import { CommonModule } from '@angular/common';
import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import {
  IonicModule,
  LoadingController,
  NavController,
  ToastController,
} from '@ionic/angular';
import { AuthService } from 'src/app/services/auth/auth.service';

import { ForgotPasswordPage } from './forgot-password.page';

describe('ForgotPasswordPage', () => {
  let component: ForgotPasswordPage;
  let fixture: ComponentFixture<ForgotPasswordPage>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ForgotPasswordPage],
      imports: [CommonModule, ReactiveFormsModule, IonicModule.forRoot()],
      providers: [
        {
          provide: AuthService,
          useValue: {
            requestPasswordReset: jasmine.createSpy(),
            confirmPasswordReset: jasmine.createSpy(),
          },
        },
        { provide: Router, useValue: { navigateByUrl: jasmine.createSpy() } },
        {
          provide: NavController,
          useValue: { navigateBack: jasmine.createSpy(), back: jasmine.createSpy() },
        },
        {
          provide: LoadingController,
          useValue: { create: jasmine.createSpy().and.resolveTo(null) },
        },
        {
          provide: ToastController,
          useValue: { create: jasmine.createSpy().and.resolveTo(null) },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(ForgotPasswordPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }));

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
