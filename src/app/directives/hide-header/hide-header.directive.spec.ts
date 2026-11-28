import { Renderer2 } from '@angular/core';
import { DomController } from '@ionic/angular';
import { HideHeaderDirective } from './hide-header.directive';

describe('HideHeaderDirective', () => {
  it('should create an instance', () => {
    const directive = new HideHeaderDirective(
      {} as DomController,
      {} as Renderer2,
    );
    expect(directive).toBeTruthy();
  });
});
