import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { LoadingController } from '@ionic/angular';
import { AuthService } from 'src/app/services/auth/auth.service';

@Component({
  selector: 'app-login',
  templateUrl: './login.page.html',
  styleUrls: ['./login.page.scss'],
})
export class LoginPage implements OnInit {
  credentialsFormGroup: FormGroup;
  isTextFieldType = false;
  loginError: string | null = null;

  constructor(
    private formBuilder: FormBuilder,
    private authService: AuthService,
    private router: Router,
    private loadingController: LoadingController,
  ) {}

  get username() {
    return this.credentialsFormGroup.get('username');
  }

  get password() {
    return this.credentialsFormGroup.get('password');
  }

  ngOnInit() {
    this.credentialsFormGroup = this.formBuilder.group({
      // Aceita o usuário (ex.: joao.silva) ou o email cadastrado
      username: ['', [Validators.required]],
      password: ['', [Validators.required, Validators.minLength(8)]],
    });
  }

  togglePasswordFieldType = () => {
    this.isTextFieldType = !this.isTextFieldType;
  };

  async login() {
    if (this.credentialsFormGroup.invalid) {
      this.credentialsFormGroup.markAllAsTouched();
      return;
    }

    this.loginError = null;

    const { username, password } = this.credentialsFormGroup.value;

    const loading = await this.loadingController.create();
    await loading.present();

    this.authService.login({ username: username.trim(), password }).subscribe({
      next: async () => {
        await loading.dismiss();
        this.router.navigateByUrl('/tabs', { replaceUrl: true });
      },
      error: async (res) => {
        await loading.dismiss();
        this.loginError = this.getLoginErrorMessage(res);
      },
    });
  }

  private getLoginErrorMessage(res: any): string {
    if (res?.status === 0) {
      return 'Sem conexão com a internet. Verifique e tente de novo.';
    }

    if (res?.status === 400 || res?.status === 401) {
      return 'Usuário, email ou senha incorretos. Confira e tente de novo.';
    }

    return (
      res?.error?.error ||
      res?.error?.detail ||
      res?.error?.message?.[0] ||
      res?.error?.message ||
      'Por favor, tente novamente.'
    );
  }
}
