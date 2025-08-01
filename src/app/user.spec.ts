import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { UserService, User } from './user';

describe('UserService', () => {
  let service: UserService;
  let httpMock: HttpTestingController;

  // Mock data for testing
  const mockUsers: User[] = [
    {
      id: 1,
      name: 'John Doe',
      username: 'johndoe',
      email: 'john@example.com',
      phone: '123-456-7890',
      website: 'john.com',
      company: { name: 'Acme Corp' },
      address: { city: 'New York', zipcode: '10001' }
    },
    {
      id: 2,
      name: 'Jane Smith',
      username: 'janesmith',
      email: 'jane@example.com',
      phone: '098-765-4321',
      website: 'jane.com',
      company: { name: 'Tech Inc' },
      address: { city: 'Los Angeles', zipcode: '90210' }
    },
    {
      id: 3,
      name: 'Bob Johnson',
      username: 'bobjohnson',
      email: 'bob@example.com',
      phone: '555-555-5555',
      website: 'bob.com',
      company: { name: 'StartUp LLC' },
      address: { city: 'New York', zipcode: '10002' }
    }
  ];

  const API_URL = 'https://jsonplaceholder.typicode.com/users';

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [UserService]
    });
    service = TestBed.inject(UserService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    // Verify no outstanding HTTP requests
    httpMock.verify();
    // Clear cache after each test
    service.clearCache();
  });

  describe('Service Creation', () => {
    it('should be created', () => {
      expect(service).toBeTruthy();
    });

    it('should have correct API URL', () => {
      expect((service as any).API_URL).toBe(API_URL);
    });

    it('should initialize with no cached data', () => {
      expect(service.isCached()).toBeFalsy();
    });
  });

  describe('getUsers()', () => {
    it('should fetch users from API', () => {
      service.getUsers().subscribe(users => {
        expect(users).toEqual(mockUsers);
        expect(users.length).toBe(3);
      });

      const req = httpMock.expectOne(API_URL);
      expect(req.request.method).toBe('GET');
      req.flush(mockUsers);
    });

    it('should handle HTTP errors gracefully', () => {
      const errorMessage = 'Network error';
      
      service.getUsers().subscribe({
        next: () => fail('Should have failed'),
        error: (error) => {
          expect(error.message).toContain('Server Error Code: 500');
        }
      });

      // Expect 4 requests total (1 initial + 3 retries)
      for (let i = 0; i < 4; i++) {
        const req = httpMock.expectOne(API_URL);
        req.flush(errorMessage, { status: 500, statusText: 'Internal Server Error' });
      }
    });

    it('should retry failed requests up to 3 times', () => {
      let requestCount = 0;
      
      service.getUsers().subscribe({
        next: () => fail('Should have failed'),
        error: (error) => {
          expect(requestCount).toBe(4); // 1 initial + 3 retries
          expect(error.message).toContain('Server Error Code: 500');
        }
      });

      // Expect 4 requests total (1 initial + 3 retries)
      for (let i = 0; i < 4; i++) {
        const req = httpMock.expectOne(API_URL);
        requestCount++;
        req.flush('Error', { status: 500, statusText: 'Server Error' });
      }
    });
  });

  describe('getUserById()', () => {
    it('should fetch a single user by ID', () => {
      const userId = 1;
      const expectedUser = mockUsers[0];

      service.getUserById(userId).subscribe(user => {
        expect(user).toEqual(expectedUser);
      });

      const req = httpMock.expectOne(`${API_URL}/${userId}`);
      expect(req.request.method).toBe('GET');
      req.flush(expectedUser);
    });

    it('should handle 404 errors for non-existent users', () => {
      const userId = 999;

      service.getUserById(userId).subscribe({
        next: () => fail('Should have failed'),
        error: (error) => {
          expect(error.message).toContain('Server Error Code: 404');
        }
      });

      // Expect 3 requests total (1 initial + 2 retries)
      for (let i = 0; i < 3; i++) {
        const req = httpMock.expectOne(`${API_URL}/${userId}`);
        req.flush('User not found', { status: 404, statusText: 'Not Found' });
      }
    });
  });

  describe('Caching Functionality', () => {
    it('should cache users data', () => {
      expect(service.isCached()).toBeFalsy();
      
      service.cacheUsers(mockUsers);
      
      expect(service.isCached()).toBeTruthy();
    });

    it('should clear cache', () => {
      service.cacheUsers(mockUsers);
      expect(service.isCached()).toBeTruthy();
      
      service.clearCache();
      
      expect(service.isCached()).toBeFalsy();
    });

    it('should return cached data when available', () => {
      service.cacheUsers(mockUsers);

      service.getUsersWithCache().subscribe(users => {
        expect(users).toEqual(mockUsers);
      });

      // No HTTP request should be made when using cache
      httpMock.expectNone(API_URL);
    });

    it('should fetch fresh data when forceRefresh is true', () => {
      service.cacheUsers(mockUsers);

      service.getUsersWithCache(true).subscribe(users => {
        expect(users).toEqual(mockUsers);
      });

      // Expect 4 requests (1 initial + 3 retries due to retry logic)
      for (let i = 0; i < 4; i++) {
        const req = httpMock.expectOne(API_URL);
        if (i === 3) {
          req.flush(mockUsers); // Success on last retry
        } else {
          req.flush('Error', { status: 500, statusText: 'Server Error' });
        }
      }
    });

    it('should fallback to cache on network error', () => {
      service.cacheUsers(mockUsers);

      service.getUsersWithCache(true).subscribe(users => {
        expect(users).toEqual(mockUsers);
      });

      // Expect 4 requests (1 initial + 3 retries), all failing
      for (let i = 0; i < 4; i++) {
        const req = httpMock.expectOne(API_URL);
        req.flush('Network error', { status: 500, statusText: 'Server Error' });
      }
    });
  });

  describe('Search Functionality', () => {
    it('should search users by name (case-insensitive)', () => {
      service.searchUsersByName('john').subscribe(users => {
        expect(users.length).toBe(2); // John Doe and Bob Johnson (contains 'o')
        expect(users.some(user => user.name === 'John Doe')).toBeTruthy();
      });

      // Expect 4 requests (1 initial + 3 retries due to retry logic)
      for (let i = 0; i < 4; i++) {
        const req = httpMock.expectOne(API_URL);
        if (i === 3) {
          req.flush(mockUsers); // Success on last retry
        } else {
          req.flush('Error', { status: 500, statusText: 'Server Error' });
        }
      }
    });

    it('should search users by username (case-insensitive)', () => {
      service.searchUsersByName('JANESMITH').subscribe(users => {
        expect(users.length).toBe(1);
        expect(users[0].username).toBe('janesmith');
      });

      const req = httpMock.expectOne(API_URL);
      req.flush(mockUsers);
    });

    it('should return empty array when no matches found', () => {
      service.searchUsersByName('nonexistent').subscribe(users => {
        expect(users.length).toBe(0);
      });

      const req = httpMock.expectOne(API_URL);
      req.flush(mockUsers);
    });

    it('should return multiple matches', () => {
      service.searchUsersByName('o').subscribe(users => {
        expect(users.length).toBe(2); // John Doe and Bob Johnson
      });

      const req = httpMock.expectOne(API_URL);
      req.flush(mockUsers);
    });
  });

  describe('City Filter Functionality', () => {
    it('should filter users by city', () => {
      service.getUsersByCity('New York').subscribe(users => {
        expect(users.length).toBe(2);
        expect(users.every(user => user.address.city === 'New York')).toBeTruthy();
      });

      const req = httpMock.expectOne(API_URL);
      req.flush(mockUsers);
    });

    it('should be case-insensitive for city search', () => {
      service.getUsersByCity('new york').subscribe(users => {
        expect(users.length).toBe(2);
      });

      const req = httpMock.expectOne(API_URL);
      req.flush(mockUsers);
    });

    it('should return empty array for non-existent city', () => {
      service.getUsersByCity('NonExistentCity').subscribe(users => {
        expect(users.length).toBe(0);
      });

      const req = httpMock.expectOne(API_URL);
      req.flush(mockUsers);
    });
  });

  describe('Error Handling', () => {
    it('should handle client-side errors', () => {
      const clientError = new ErrorEvent('Network error', {
        message: 'Connection failed'
      });

      service.getUsers().subscribe({
        next: () => fail('Should have failed'),
        error: (error) => {
          expect(error.message).toContain('Client Error: Connection failed');
        }
      });

      // Expect 4 requests (1 initial + 3 retries)
      for (let i = 0; i < 4; i++) {
        const req = httpMock.expectOne(API_URL);
        req.error(clientError);
      }
    });

    it('should handle unknown errors', () => {
      service.getUsers().subscribe({
        next: () => fail('Should have failed'),
        error: (error) => {
          expect(error.message).toContain('Server Error Code: 0');
        }
      });

      // Expect 4 requests (1 initial + 3 retries)
      for (let i = 0; i < 4; i++) {
        const req = httpMock.expectOne(API_URL);
        req.error(new ProgressEvent('Unknown error'));
      }
    });
  });

  describe('Integration Tests', () => {
    it('should work with simple fetch operation', () => {
      service.getUsers().subscribe(users => {
        expect(users).toEqual(mockUsers);
      });

      const req = httpMock.expectOne(API_URL);
      req.flush(mockUsers);
    });

    it('should work with real-world user data structure', () => {
      const realWorldUser: User = {
        id: 1,
        name: 'Leanne Graham',
        username: 'Bret',
        email: 'Sincere@april.biz',
        phone: '1-770-736-8031 x56442',
        website: 'hildegard.org',
        company: {
          name: 'Romaguera-Crona'
        },
        address: {
          city: 'Gwenborough',
          zipcode: '92998-3874'
        }
      };

      service.getUsers().subscribe(users => {
        expect(users[0]).toEqual(realWorldUser);
      });

      const req = httpMock.expectOne(API_URL);
      req.flush([realWorldUser]);
    });
  });
});
