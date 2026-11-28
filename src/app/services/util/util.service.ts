import { DatePipe } from '@angular/common';
import { Injectable } from '@angular/core';
import { ToastButton, ToastController } from '@ionic/angular';
import { FakeArrayPipe } from 'src/app/pipes/fake-array/fake-array.pipe';

enum UnitValue {
  minute = 60 * 1000,
  hour = 60 * 60 * 1000,
  day = 24 * 60 * 60 * 1000,
  month = 30 * 24 * 60 * 60 * 1000,
  year = 365 * 24 * 60 * 60 * 1000,
}

@Injectable({
  providedIn: 'root',
})
export class UtilService {
  datePipe = new DatePipe('pt-BR');
  fakeArrayPipe = new FakeArrayPipe();

  firstYear = 2022;
  years = Array.from(
    { length: new Date().getFullYear() - this.firstYear + 1 },
    (_, index) => `${this.firstYear + index}`,
  );

  months = [
    {
      text: 'Janeiro',
      value: 0,
    },
    {
      text: 'Fevereiro',
      value: 1,
    },
    {
      text: 'Março',
      value: 2,
    },
    {
      text: 'Abril',
      value: 3,
    },
    {
      text: 'Maio',
      value: 4,
    },
    {
      text: 'Junho',
      value: 5,
    },
    {
      text: 'Julho',
      value: 6,
    },
    {
      text: 'Agosto',
      value: 7,
    },
    {
      text: 'Setembro',
      value: 8,
    },
    {
      text: 'Outubro',
      value: 9,
    },
    {
      text: 'Novembro',
      value: 10,
    },
    {
      text: 'Dezembro',
      value: 11,
    },
  ];

  sundaysOfMonth: number[] = [];

  constructor(private toastController: ToastController) {}

  setSundaysOnMonth(
    month: number = new Date().getMonth(),
    year: number = new Date().getFullYear(),
  ) {
    const days = new Date(year, month + 1, 0).getDate();
    const sundays = [8 - new Date(`${month + 1}/01/${year}`).getDay()];

    for (let sunday = sundays[0] + 7; sunday < days; sunday += 7) {
      sundays.push(sunday);
    }

    this.sundaysOfMonth = [...sundays];
  }

  geLastEbdDate() {
    const lastEbdDate = new Date();

    lastEbdDate.setDate(lastEbdDate.getDate() - lastEbdDate.getDay());

    return {
      day: String(lastEbdDate.getDate()),
      month: String(lastEbdDate.getMonth() + 1),
      year: String(lastEbdDate.getFullYear()),
    };
  }

  dateToString(date: Date) {
    const day = date.getDate() > 9 ? date.getDate() : `0${date.getDate()}`;
    const month =
      date.getMonth() + 1 > 9 ? date.getMonth() + 1 : `0${date.getMonth() + 1}`;
    const year = date.getFullYear();

    return `${day}/${month}/${year}`;
  }

  olderThan(
    date: string,
    amount: number,
    unit: 'minutes' | 'hours' | 'days' | 'months' | 'years',
  ) {
    const now = new Date();
    const dateToCompare = new Date(date);

    switch (unit) {
      case 'minutes':
        return (
          now.getTime() - dateToCompare.getTime() > amount * UnitValue.minute
        );
      case 'hours':
        return (
          now.getTime() - dateToCompare.getTime() > amount * UnitValue.hour
        );
      case 'days':
        return now.getTime() - dateToCompare.getTime() > amount * UnitValue.day;
      case 'months':
        return (
          now.getTime() - dateToCompare.getTime() > amount * UnitValue.month
        );
      case 'years':
        return (
          now.getTime() - dateToCompare.getTime() > amount * UnitValue.year
        );
      default:
        return false;
    }
  }

  async showToastController(
    message: string,
    color: string,
    position: 'top' | 'bottom' | 'middle',
    duration: number | null = 2500,
    icon: string = '',
    buttons: ToastButton[] | null = null,
  ) {
    if (await this.toastController.getTop()) {
      this.toastController.dismiss();
    }

    const toast = await this.toastController.create({
      message,
      color,
      position,
      icon,
      cssClass: 'toast-controller',
      ...(duration && { duration }),
      ...(buttons && { buttons }),
    });

    toast.present();
  }
}
