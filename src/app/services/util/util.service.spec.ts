import { TestBed } from '@angular/core/testing';

import { UtilService } from './util.service';

describe('UtilService', () => {
  let service: UtilService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(UtilService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('olderThan', () => {
    it('should return true if the date is older than the specified amount of minutes', () => {
      const date = new Date(Date.now() - 2 * 60 * 1000).toISOString(); // 2 minutes ago
      expect(service.olderThan(date, 1, 'minutes')).toBe(true);
    });

    it('should return false if the date is not older than the specified amount of minutes', () => {
      const date = new Date(Date.now() - 30 * 1000).toISOString(); // 30 seconds ago
      expect(service.olderThan(date, 1, 'minutes')).toBe(false);
    });

    it('should return true if the date is older than the specified amount of hours', () => {
      const date = new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(); // 2 hours ago
      expect(service.olderThan(date, 1, 'hours')).toBe(true);
    });

    it('should return false if the date is not older than the specified amount of hours', () => {
      const date = new Date(Date.now() - 30 * 60 * 1000).toISOString(); // 30 minutes ago
      expect(service.olderThan(date, 1, 'hours')).toBe(false);
    });

    it('should return true if the date is older than the specified amount of days', () => {
      const date = new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(); // 2 days ago
      expect(service.olderThan(date, 1, 'days')).toBe(true);
    });
  });
});
