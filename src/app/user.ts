import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, catchError, retry, throwError } from 'rxjs';

/**
 * Interface representing a user from the JSONPlaceholder API
 */
export interface User {
  id: number;
  name: string;
  username: string;
  email: string;
  phone: string;
  website: string;
  company: {
    name: string;
  };
  address: {
    city: string;
    zipcode: string;
  };
}

/**
 * Service for managing user data operations
 * Handles fetching and caching user data from JSONPlaceholder API
 */
@Injectable({
  providedIn: 'root'
})
export class UserService {
  private readonly API_URL = 'https://jsonplaceholder.typicode.com/users';
  private usersCache: User[] | null = null;

  constructor(private http: HttpClient) { }

  /**
   * Fetches all users from the JSONPlaceholder API
   * Implements retry logic and error handling
   * @returns Observable<User[]> - Array of users
   */
  getUsers(): Observable<User[]> {
    return this.http.get<User[]>(this.API_URL).pipe(
      retry(3), // Retry failed requests up to 3 times
      catchError(this.handleError)
    );
  }

  /**
   * Fetches a single user by ID
   * @param id - The user ID to fetch
   * @returns Observable<User> - Single user object
   */
  getUserById(id: number): Observable<User> {
    return this.http.get<User>(`${this.API_URL}/${id}`).pipe(
      retry(2),
      catchError(this.handleError)
    );
  }

  /**
   * Fetches users with caching mechanism
   * Returns cached data if available, otherwise fetches from API
   * @param forceRefresh - Whether to bypass cache and fetch fresh data
   * @returns Observable<User[]> - Array of users
   */
  getUsersWithCache(forceRefresh = false): Observable<User[]> {
    if (this.usersCache && !forceRefresh) {
      return new Observable<User[]>(observer => {
        observer.next(this.usersCache!);
        observer.complete();
      });
    }

    return this.getUsers().pipe(
      catchError(error => {
        // If fresh fetch fails and we have cached data, return cache
        if (this.usersCache) {
          return new Observable<User[]>(observer => {
            observer.next(this.usersCache!);
            observer.complete();
          });
        }
        return throwError(() => error);
      })
    );
  }

  /**
   * Caches the users data for future use
   * @param users - Array of users to cache
   */
  cacheUsers(users: User[]): void {
    this.usersCache = [...users];
  }

  /**
   * Clears the users cache
   */
  clearCache(): void {
    this.usersCache = null;
  }

  /**
   * Checks if users data is cached
   * @returns boolean - True if cache exists
   */
  isCached(): boolean {
    return this.usersCache !== null;
  }

  /**
   * Searches users by name (case-insensitive)
   * @param searchTerm - The term to search for in user names
   * @returns Observable<User[]> - Filtered array of users
   */
  searchUsersByName(searchTerm: string): Observable<User[]> {
    return new Observable<User[]>(observer => {
      this.getUsers().subscribe({
        next: (users) => {
          const filteredUsers = users.filter(user =>
            user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            user.username.toLowerCase().includes(searchTerm.toLowerCase())
          );
          observer.next(filteredUsers);
          observer.complete();
        },
        error: (error) => observer.error(error)
      });
    });
  }

  /**
   * Gets users from a specific city
   * @param city - The city name to filter by
   * @returns Observable<User[]> - Users from the specified city
   */
  getUsersByCity(city: string): Observable<User[]> {
    return new Observable<User[]>(observer => {
      this.getUsers().subscribe({
        next: (users) => {
          const cityUsers = users.filter(user =>
            user.address.city.toLowerCase() === city.toLowerCase()
          );
          observer.next(cityUsers);
          observer.complete();
        },
        error: (error) => observer.error(error)
      });
    });
  }

  /**
   * Private method to handle HTTP errors
   * @param error - The error object from HTTP request
   * @returns Observable<never> - Error observable
   */
  private handleError(error: any): Observable<never> {
    let errorMessage = 'An unknown error occurred';
    
    if (error.error instanceof ErrorEvent) {
      // Client-side error
      errorMessage = `Client Error: ${error.error.message}`;
    } else {
      // Server-side error
      errorMessage = `Server Error Code: ${error.status}\nMessage: ${error.message}`;
    }
    
    console.error('UserService Error:', errorMessage);
    return throwError(() => new Error(errorMessage));
  }
}
