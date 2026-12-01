import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { AlertController, AlertInput, NavController } from '@ionic/angular';
import { API_ENDPOINT } from 'config';
import jwt_decode from 'jwt-decode';
import { BehaviorSubject, from, Observable } from 'rxjs';
import { map, switchMap, tap } from 'rxjs/operators';
import { IUser } from 'src/app/interfaces';
import { StorageService } from '../storage/storage.service';
import { UserService } from '../user/user.service';
import { UtilService } from '../util/util.service';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  $isAuthenticated: BehaviorSubject<boolean> = new BehaviorSubject<boolean>(
    null,
  );
  token: { access: string; refresh: string } = null;
  $user: BehaviorSubject<IUser> = new BehaviorSubject<IUser>(null);

  constructor(
    private readonly storageService: StorageService,
    private readonly httpClient: HttpClient,
    private readonly utilService: UtilService,
    private readonly alertController: AlertController,
    private readonly userService: UserService,
    private readonly navController: NavController,
  ) {
    this.loadToken();
  }

  async loadToken() {
    const token = await this.storageService.get('jwt');
    if (token && this.validRefreshToken(token)) {
      this.token = token;
      this.$isAuthenticated.next(true);
      this.loadUser(token);
    } else {
      this.$isAuthenticated.next(false);
    }
  }

  // validAccessToken({ access }: { access: string; refresh: string } = this.token) {
  validAccessToken(
    { access }: { access: string; refresh: string } = this.token,
  ) {
    const { exp }: any = jwt_decode(access);
    return !!(new Date().getTime() < Number(`${exp}000`));
  }

  validRefreshToken(
    { refresh }: { access: string; refresh: string } = this.token,
  ) {
    const { exp }: any = jwt_decode(refresh);
    return !!(new Date().getTime() < Number(`${exp}000`));
  }

  async loadUser({ access }: { access: string; refresh: string } = this.token) {
    const tempUser: any = jwt_decode(access);

    const user: IUser = {
      ...tempUser,
      classesAsATeacher: tempUser?.classes_as_a_teacher,
      classesAsASecretary: tempUser?.classes_as_a_secretary,
      isSuperuser: tempUser?.is_superuser,
      tokenType: tempUser?.token_type,
      userId: tempUser?.user_id,
      passwordChangedAt: tempUser?.password_changed_at || null,
    };

    user.fullAccess = !!(
      user.isSuperuser ||
      user.groups?.find((group) =>
        ['admin', 'secretaria da igreja', 'superintendência'].includes(
          group?.name?.toLowerCase(),
        ),
      )
    );

    this.$user.next(user);

    await this.userShouldUpdateInfo(
      user.userId,
      user.email,
      user.whatsapp,
      user.passwordChangedAt,
    );
  }

  async handleWhatsappUpdate(userId: number, currentWhatsappNumber: string) {
    // crate the alert logic here
  }

  async userShouldUpdateInfo(
    userId,
    currentEmail = '',
    currentWhatsapp = '',
    passwordChangedAt = null,
  ) {
    const hasEmail = !!currentEmail;

    const passwordNeedsUpdate =
      !passwordChangedAt ||
      this.utilService.olderThan(passwordChangedAt, 120, 'days');

    let showAlert = false;

    const lastTimeUserSawAlert = await this.storageService.get(
      'lastTimeUserSawAlert',
    );

    if (lastTimeUserSawAlert) {
      showAlert = this.utilService.olderThan(lastTimeUserSawAlert, 1, 'days');
    } else {
      showAlert = true;
    }

    const inputs: AlertInput[] = [];

    if (showAlert && (!hasEmail || passwordNeedsUpdate)) {
      let header = '';
      let message = '';

      let eyePasswordIconTop = '52.5%';
      let eyePasswordConfirmIconTop = '68.5%';

      if (!hasEmail && passwordNeedsUpdate) {
        header = 'Atualização de informações de acesso';
        message =
          'Já faz um tempo que você não atualiza suas informações de acesso.';

        eyePasswordIconTop = '62.5%';
        eyePasswordConfirmIconTop = '78.5%';

        inputs.push({
          name: 'email',
          type: 'email',
          placeholder: 'Digite o seu melhor email',
          attributes: {
            required: true,
            autocomplete: 'email',
          },
        });
        inputs.push({
          name: 'password',
          type: 'password',
          placeholder: 'Digite uma nova senha',
          min: 8,
          attributes: {
            required: true,
            autocomplete: 'off',
          },
        });
        inputs.push({
          name: 'confirmPassword',
          type: 'password',
          placeholder: 'Confirme a senha',
          min: 8,
          attributes: {
            required: true,
            autocomplete: 'off',
          },
        });
      } else if (!hasEmail) {
        header = 'Atualização de email';
        message = 'Você ainda não possui um email cadastrado.';
        inputs.push({
          name: 'email',
          type: 'email',
          placeholder: 'Digite o seu melhor email',
          attributes: {
            required: true,
            autocomplete: 'email',
          },
        });
      } else {
        header = 'Atualização de senha';
        message = 'Já faz um tempo que você não atualiza sua senha.';
        inputs.push({
          name: 'password',
          type: 'password',
          placeholder: 'Digite uma nova senha',
          min: 8,
          attributes: {
            required: true,
            autocomplete: 'off',
          },
        });
        inputs.push({
          name: 'confirmPassword',
          type: 'password',
          placeholder: 'Confirme a senha',
          min: 8,
          attributes: {
            required: true,
            autocomplete: 'off',
          },
        });
      }

      const alert = await this.alertController.create({
        header,
        message,
        inputs,
        buttons: [
          {
            text: 'Agora não',
            role: 'cancel',
            handler: async () => {
              await this.storageService.set('lastTimeUserSawAlert', new Date());
              await this.handleWhatsappUpdate(userId, currentWhatsapp);
            },
          },
          {
            text: 'Salvar',
            role: 'save',
            handler: async ({ email, password, confirmPassword }) => {
              if (!email && !password) {
                this.utilService.showToastController(
                  'Por favor, preencha os campos obrigatórios.',
                  'danger',
                  'top',
                );
                return false;
              }

              if (password && password !== confirmPassword) {
                this.utilService.showToastController(
                  'As senhas não conferem.',
                  'danger',
                  'top',
                );
                return false;
              }

              if (password && password.length < 8) {
                this.utilService.showToastController(
                  'A senha deve ter pelo menos 8 caracteres.',
                  'danger',
                  'top',
                );
                return false;
              }

              if (email) {
                const emailRegex =
                  /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

                if (!emailRegex.test(email)) {
                  this.utilService.showToastController(
                    'Por favor, insira um email válido.',
                    'danger',
                    'top',
                  );

                  return false;
                }
              }

              const buttons = document.querySelectorAll('ion-alert button');
              buttons.forEach((button) => {
                button.setAttribute('disabled', 'true');
              });

              const inputs = document.querySelectorAll('ion-alert input');
              inputs.forEach((input) => {
                input.setAttribute('disabled', 'true');
              });

              try {
                await this.userService
                  .saveUserDetails(userId, { email, password })
                  .toPromise();

                this.logout();

                this.navController.navigateRoot('login', { replaceUrl: true });

                await this.storageService.set(
                  'lastTimeUserSawAlert',
                  new Date(),
                );

                this.utilService.showToastController(
                  'Informações atualizadas com sucesso! Faça login novamente.',
                  'success',
                  'top',
                  5000,
                );
              } catch (error) {
                console.log('error', error);
                this.utilService.showToastController(
                  'Houve um erro ao atualizar suas informações. Tente novamente mais tarde.',
                  'danger',
                  'top',
                  4500,
                );

                await this.storageService.set(
                  'lastTimeUserSawAlert',
                  new Date(),
                );
              } finally {
                buttons.forEach((button) => {
                  button.removeAttribute('disabled');
                });

                inputs.forEach((input) => {
                  input.removeAttribute('disabled');
                });
              }
            },
          },
        ],
      });

      await alert.present();

      if (passwordNeedsUpdate) {
        this.handleSeePassword(eyePasswordIconTop, hasEmail ? 0 : 1);

        this.handleSeePassword(eyePasswordConfirmIconTop, hasEmail ? 1 : 2);
      }
    }
  }

  handleSeePassword(iconTop: string, position: number) {
    let isPasswordVisible = false;

    const inputElement = document.querySelectorAll('ion-alert input')[
      position
    ] as HTMLInputElement;

    const eyeIcon = document.createElement('ion-icon');
    eyeIcon.setAttribute('name', 'eye-off');
    eyeIcon.style.position = 'absolute';
    eyeIcon.style.right = '1.5rem';
    eyeIcon.style.top = iconTop;
    eyeIcon.style.transform = 'translateY(-50%)';
    eyeIcon.style.fontSize = '1.2rem';
    eyeIcon.style.cursor = 'pointer';

    eyeIcon.addEventListener('click', () => {
      isPasswordVisible = !isPasswordVisible;
      inputElement.type = isPasswordVisible ? 'text' : 'password';
      eyeIcon.setAttribute('name', isPasswordVisible ? 'eye' : 'eye-off');
    });

    setTimeout(() => {
      inputElement?.parentElement?.appendChild(eyeIcon);
    }, 50);
  }

  login(credentials: { username: string; password: string }): Observable<any> {
    return this.httpClient.post(`${API_ENDPOINT}/ebd/login/`, credentials).pipe(
      map((token: any) => token),
      switchMap((token) => from(this.handleToken(token))),
      tap(() => this.$isAuthenticated.next(true)),
    );
  }

  async handleToken(token) {
    this.token = token;
    await this.storageService.set('jwt', token);
    return await this.loadToken();
  }

  async logout() {
    this.$isAuthenticated.next(false);
    this.storageService.delete('jwt');
  }

  refreshAccessToken(
    token: { refresh: string } = this.token,
  ): Observable<{ access: string; refresh: string }> {
    return this.httpClient.post(`${API_ENDPOINT}/token/refresh/`, token).pipe(
      map(({ access }: { access: string }) => ({
        access,
        refresh: token.refresh,
      })),
    );
  }

  requestPasswordReset(email: string) {
    return this.httpClient.post(`${API_ENDPOINT}/password_reset/`, {
      email,
    });
  }

  confirmPasswordReset(token: string, password: string) {
    return this.httpClient.post(`${API_ENDPOINT}/password_reset/confirm/`, {
      token,
      password,
    });
  }
}
