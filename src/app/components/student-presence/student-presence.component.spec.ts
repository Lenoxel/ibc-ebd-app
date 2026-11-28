import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { IonicModule } from '@ionic/angular';
import { AuthService } from 'src/app/services/auth/auth.service';
import { LessonService } from 'src/app/services/lesson/lesson.service';
import { UtilService } from 'src/app/services/util/util.service';

import { StudentPresenceComponent } from './student-presence.component';

describe('StudentPresenceComponent', () => {
  let component: StudentPresenceComponent;
  let fixture: ComponentFixture<StudentPresenceComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ StudentPresenceComponent ],
      imports: [IonicModule.forRoot()],
      providers: [
        { provide: LessonService, useValue: {} },
        { provide: UtilService, useValue: {} },
        { provide: AuthService, useValue: {} },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(StudentPresenceComponent);
    component = fixture.componentInstance;
    component.presenceRegister = {
      id: 1,
      attended: false,
      justification: '',
      tempRegisterOn: null,
      register_on: null,
      person_name: 'Student',
      person_nickname: '',
      person_ebd_relation: 'aluno',
      is_teacher: false,
      is_secretary: false,
      lesson_title: 'Lesson',
      labels: [],
      labels_to_remove: [],
      labelIds: [],
    };
    component.ebdLabels = [];
    fixture.detectChanges();
  }));

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
