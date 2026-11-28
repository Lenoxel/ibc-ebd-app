import { CommonModule } from '@angular/common';
import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { SwiperModule } from 'swiper/angular';
import { UtilService } from 'src/app/services/util/util.service';

import { AnalyticsStudentComponent } from './analytics-student.component';

describe('AnalyticsStudentComponent', () => {
  let component: AnalyticsStudentComponent;
  let fixture: ComponentFixture<AnalyticsStudentComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ AnalyticsStudentComponent ],
      imports: [CommonModule, FormsModule, IonicModule.forRoot(), SwiperModule],
      providers: [{ provide: UtilService, useValue: {} }],
    }).compileComponents();

    spyOn(AnalyticsStudentComponent.prototype, 'ngAfterViewInit').and.stub();
    fixture = TestBed.createComponent(AnalyticsStudentComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }));

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
