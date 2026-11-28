import { HttpClientTestingModule } from '@angular/common/http/testing';
import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import {
  ActivatedRoute,
  convertToParamMap,
  Router,
} from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { IonicModule } from '@ionic/angular';
import { BehaviorSubject, of } from 'rxjs';
import { AuthService } from 'src/app/services/auth/auth.service';
import { PipesModule } from 'src/app/pipes/pipes.module';

import { LessonClassPresencesPage } from './lesson-class-presences.page';

describe('LessonClassPresencesPage', () => {
  let component: LessonClassPresencesPage;
  let fixture: ComponentFixture<LessonClassPresencesPage>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ LessonClassPresencesPage ],
      imports: [
        HttpClientTestingModule,
        IonicModule.forRoot(),
        RouterTestingModule,
        PipesModule,
      ],
      providers: [
        {
          provide: ActivatedRoute,
          useValue: {
            paramMap: of(convertToParamMap({ lessonId: '1', classId: '1' })),
          },
        },
        {
          provide: AuthService,
          useValue: {
            $user: new BehaviorSubject({
              fullAccess: true,
              classesAsASecretary: [],
              classesAsATeacher: [],
            }),
          },
        },
      ],
    }).compileComponents();

    spyOn(TestBed.inject(Router), 'navigateByUrl');
    fixture = TestBed.createComponent(LessonClassPresencesPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }));

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
