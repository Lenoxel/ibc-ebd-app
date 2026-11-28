import { HttpClientTestingModule } from '@angular/common/http/testing';
import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { IonicModule } from '@ionic/angular';
import { of } from 'rxjs';

import { LessonClassesPage } from './lesson-classes.page';

describe('LessonClassesPage', () => {
  let component: LessonClassesPage;
  let fixture: ComponentFixture<LessonClassesPage>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ LessonClassesPage ],
      imports: [HttpClientTestingModule, IonicModule.forRoot(), RouterTestingModule],
      providers: [{
        provide: ActivatedRoute,
        useValue: { paramMap: of(convertToParamMap({ lessonId: '1' })) },
      }],
    }).compileComponents();

    fixture = TestBed.createComponent(LessonClassesPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }));

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
