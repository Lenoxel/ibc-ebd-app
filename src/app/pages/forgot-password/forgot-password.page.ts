import { Component, OnDestroy, OnInit } from '@angular/core';
import {
  AbstractControl,
  FormBuilder,
  FormGroup,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import { Router } from '@angular/router';
import { LoadingController, ToastController } from '@ionic/angular';
import { Subscription, interval } from 'rxjs';
import { AuthService } from 'src/app/services/auth/auth.service';

// DJANGO_REST_MULTITOKENAUTH_RESET_TOKEN_EXPIRY_TIME = 0.05  (horas = 3 minutos)
const CODE_VALIDITY_SECONDS = 180;

function sixDigits(control: AbstractControl): ValidationErrors | null {
  const digits = String(control.value ?? '').replace(/\D/g, '');

  return /^\d{6}$/.test(digits) ? null : { sixDigits: true };
}

@Component({
  selector: 'app-forgot-password',
  templateUrl: './forgot-password.page.html',
  styleUrls: ['./forgot-password.page.scss'],
})
export class ForgotPasswordPage implements OnInit, OnDestroy {
  step: 'email' | 'reset' = 'email';
  emailForm: FormGroup;
  resetForm: FormGroup;
  submittedEmail = '';
  isPasswordVisible = false;
  errorMessage: string | null = null;
  secondsLeft = 0;

  private expiresAt = 0;
  private timerSub?: Subscription;

  constructor(
    private formBuilder: FormBuilder,
    private authService: AuthService,
    private router: Router,
    private loadingController: LoadingController,
    private toastController: ToastController,
  ) {}

  get email() {
    return this.emailForm.get('email');
  }

  get code() {
    return this.resetForm.get('code');
  }

  get password() {
    return this.resetForm.get('password');
  }

  get expired(): boolean {
    return this.step === 'reset' && this.secondsLeft === 0;
  }

  get timeLeftLabel(): string {
    const minutes = Math.floor(this.secondsLeft / 60);
    const seconds = this.secondsLeft % 60;
    return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
  }

  ngOnInit() {
    this.emailForm = this.formBuilder.group({
      email: ['', [Validators.required, Validators.email]],
    });

    this.resetForm = this.formBuilder.group({
      code: ['', [Validators.required, sixDigits]],
      password: ['', [Validators.required, Validators.minLength(8)]],
    });
  }

  ngOnDestroy() {
    this.stopCountdown();
  }

  togglePasswordVisibility() {
    this.isPasswordVisible = !this.isPasswordVisible;
  }

  sendCode() {
    if (this.emailForm.invalid) {
      this.emailForm.markAllAsTouched();
      return;
    }

    const email = this.emailForm.value.email.trim();

    console.log(
      `[sendCode] Solicitando código de redefinição de senha para o email: ${email}`,
    );

    this.requestCode(email, () => {
      console.log(
        `[sendCode] Código de redefinição de senha enviado para o email: ${email}`,
      );
      this.submittedEmail = email;
      this.resetForm.reset();
      this.step = 'reset';
      this.startCountdown();
    });
  }

  resendCode() {
    if (!this.expired) {
      return;
    }

    this.requestCode(this.submittedEmail, () => {
      this.code?.reset();
      this.startCountdown();
      this.showToast('Enviamos um novo código para o seu email.');
    });
  }

  changeEmail() {
    this.stopCountdown();
    this.errorMessage = null;
    this.resetForm.reset();
    this.step = 'email';
  }

  private async requestCode(email: string, onSuccess: () => void) {
    this.errorMessage = null;

    const loading = await this.loadingController.create();
    await loading.present();

    this.authService.requestPasswordReset(email).subscribe({
      next: async () => {
        console.log(
          `[requestCode] Código de redefinição de senha enviado para o email: ${email}`,
        );
        await loading.dismiss();
        onSuccess();
      },
      error: async (res) => {
        console.log(
          `[requestCode] Erro ao solicitar código de redefinição de senha para o email: ${email}`,
          res,
        );
        await loading.dismiss();
        this.errorMessage = this.getRequestErrorMessage(res);
      },
    });
  }

  async resetPassword() {
    if (this.expired) {
      return;
    }

    if (this.resetForm.invalid) {
      this.resetForm.markAllAsTouched();
      return;
    }

    this.errorMessage = null;

    const token = String(this.resetForm.value.code).replace(/\D/g, '');
    const password = this.resetForm.value.password;

    const loading = await this.loadingController.create();
    await loading.present();

    this.authService.confirmPasswordReset(token, password).subscribe({
      next: async () => {
        await loading.dismiss();
        this.stopCountdown();
        await this.showToast('Senha alterada! Entre com a sua nova senha.');
        this.router.navigateByUrl('/login', { replaceUrl: true });
      },
      error: async (res) => {
        await loading.dismiss();
        this.errorMessage = this.getConfirmErrorMessage(res);
      },
    });
  }

  private startCountdown() {
    this.stopCountdown();

    this.expiresAt = Date.now() + CODE_VALIDITY_SECONDS * 1000;

    this.updateSecondsLeft();

    this.timerSub = interval(1000).subscribe(() => {
      this.updateSecondsLeft();
      if (this.secondsLeft === 0) {
        this.stopCountdown();
      }
    });
  }

  private stopCountdown() {
    this.timerSub?.unsubscribe();
    this.timerSub = undefined;
  }

  private updateSecondsLeft() {
    this.secondsLeft = Math.max(
      0,
      Math.ceil((this.expiresAt - Date.now()) / 1000),
    );
  }

  private getRequestErrorMessage(res: any): string {
    if (res?.status === 0) {
      return 'Sem conexão com a internet. Verifique e tente de novo.';
    }

    if (res?.status === 429) {
      return 'Muitos pedidos em pouco tempo. Aguarde um pouco e tente de novo.';
    }

    if (res?.status === 400) {
      return 'Confira se o email foi digitado corretamente.';
    }

    return 'Não foi possível enviar o código. Tente novamente.';
  }

  private getConfirmErrorMessage(res: any): string {
    if (res?.status === 0) {
      return 'Sem conexão com a internet. Verifique e tente de novo.';
    }

    if (res?.status === 429) {
      return 'Muitas tentativas. Aguarde um pouco e tente de novo.';
    }

    if (res?.status === 404) {
      return 'Código incorreto ou expirado. Confira o código que chegou no seu email.';
    }

    if (res?.status === 400) {
      const passwordErrors = res?.error?.password;

      if (Array.isArray(passwordErrors) && passwordErrors.length) {
        return passwordErrors.join(' ');
      }

      return 'Confira o código e a senha e tente de novo.';
    }

    return 'Não foi possível alterar a senha. Tente novamente.';
  }

  private async showToast(message: string) {
    const toast = await this.toastController.create({
      message,
      duration: 4000,
      position: 'top',
      color: 'success',
    });

    await toast.present();
  }
}
