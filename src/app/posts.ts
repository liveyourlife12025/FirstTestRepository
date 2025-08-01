import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError, retry } from 'rxjs/operators';

export interface Post {
  id: number;
  title: string;
  body: string;
  userId: number;
}

export interface CreatePost {
  title: string;
  body: string;
  userId: number;
}

@Injectable({
  providedIn: 'root'
})
export class Posts {
  private apiUrl = 'https://jsonplaceholder.typicode.com/posts';

  constructor(private http: HttpClient) {}

  /**
   * Get all posts from the API
   * @returns Observable<Post[]>
   */
  getPosts(): Observable<Post[]> {
    return this.http.get<Post[]>(this.apiUrl)
      .pipe(
        retry(2), // Retry up to 2 times on failure
        catchError(this.handleError)
      );
  }

  /**
   * Get a single post by ID
   * @param id - Post ID
   * @returns Observable<Post>
   */
  getPost(id: number): Observable<Post> {
    return this.http.get<Post>(`${this.apiUrl}/${id}`)
      .pipe(
        retry(2),
        catchError(this.handleError)
      );
  }

  /**
   * Create a new post
   * @param post - Post data without ID
   * @returns Observable<Post>
   */
  createPost(post: CreatePost): Observable<Post> {
    return this.http.post<Post>(this.apiUrl, post, {
      headers: {
        'Content-type': 'application/json; charset=UTF-8',
      }
    })
    .pipe(
      catchError(this.handleError)
    );
  }

  /**
   * Update an existing post
   * @param post - Post data with ID
   * @returns Observable<Post>
   */
  updatePost(post: Post): Observable<Post> {
    return this.http.put<Post>(`${this.apiUrl}/${post.id}`, post, {
      headers: {
        'Content-type': 'application/json; charset=UTF-8',
      }
    })
    .pipe(
      catchError(this.handleError)
    );
  }

  /**
   * Partially update an existing post
   * @param id - Post ID
   * @param updates - Partial post data
   * @returns Observable<Post>
   */
  patchPost(id: number, updates: Partial<Post>): Observable<Post> {
    return this.http.patch<Post>(`${this.apiUrl}/${id}`, updates, {
      headers: {
        'Content-type': 'application/json; charset=UTF-8',
      }
    })
    .pipe(
      catchError(this.handleError)
    );
  }

  /**
   * Delete a post by ID
   * @param id - Post ID
   * @returns Observable<any>
   */
  deletePost(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${id}`)
      .pipe(
        catchError(this.handleError)
      );
  }

  /**
   * Get posts by user ID
   * @param userId - User ID
   * @returns Observable<Post[]>
   */
  getPostsByUser(userId: number): Observable<Post[]> {
    return this.http.get<Post[]>(`${this.apiUrl}?userId=${userId}`)
      .pipe(
        retry(2),
        catchError(this.handleError)
      );
  }

  /**
   * Handle HTTP errors
   * @param error - HTTP error response
   * @returns Observable that throws an error
   */
  private handleError(error: HttpErrorResponse): Observable<never> {
    let errorMessage = 'An unknown error occurred!';
    
    if (error.error instanceof ErrorEvent) {
      // Client-side error
      errorMessage = `Error: ${error.error.message}`;
    } else {
      // Server-side error
      errorMessage = `Error Code: ${error.status}\nMessage: ${error.message}`;
    }
    
    console.error(errorMessage);
    return throwError(() => new Error(errorMessage));
  }
}
