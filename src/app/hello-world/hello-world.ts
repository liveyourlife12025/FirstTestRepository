import { Component, OnInit } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { HighlightDirective } from '../highlight';
import { Posts, Post, CreatePost } from '../posts';
import { FormsModule } from '@angular/forms';

interface Product {
  id: number;
  name: string;
  price: number;
  category: string;
  inStock: boolean;
}

interface User {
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

@Component({
  selector: 'app-hello-world',
  imports: [DecimalPipe, HighlightDirective, FormsModule],
  templateUrl: './hello-world.html',
  styleUrl: './hello-world.css'
})
/**
 * The `HelloWorld` Angular component demonstrates integration with external APIs and a custom service
 * to manage users and posts. It provides a sample product list, fetches users from JSONPlaceholder,
 * and performs CRUD operations on posts using a dedicated service. The component manages loading and error states,
 * supports manual refresh, and includes a form for creating new posts. All operations provide user feedback
 * and update the local state for a responsive UI.
 *
 * @remarks
 * - Uses Angular's `HttpClient` for HTTP requests.
 * - Relies on a custom `Posts` service for post management.
 * - Demonstrates best practices for state management, error handling, and user interaction in Angular.
 *
 * @example
 * ```typescript
 * <app-hello-world></app-hello-world>
 * ```
 */
export class HelloWorld implements OnInit {
  products: Product[] = [
    { id: 1, name: 'Laptop', price: 999.99, category: 'Electronics', inStock: true },
    { id: 2, name: 'Smartphone', price: 599.99, category: 'Electronics', inStock: true },
    { id: 3, name: 'Coffee Mug', price: 12.99, category: 'Kitchen', inStock: false },
    { id: 4, name: 'Desk Chair', price: 249.99, category: 'Furniture', inStock: true },
    { id: 5, name: 'Notebook', price: 8.99, category: 'Office', inStock: true },
    { id: 6, name: 'Water Bottle', price: 19.99, category: 'Sports', inStock: false },
    { id: 7, name: 'Headphones', price: 89.99, category: 'Electronics', inStock: true },
    { id: 8, name: 'Proten Powder', price: 1000, category: 'Health', inStock: true }
  ];

  users: User[] = [];
  loading = false;
  error: string | null = null;

  // Posts related properties
  posts: Post[] = [];
  postsLoading = false;
  postsError: string | null = null;
  showCreateForm = false;
  
  // Form data for creating new posts
  newPost: CreatePost = {
    title: '',
    body: '',
    userId: 1
  };

  /**
   * Constructor - Initializes the component with required dependencies
   * @param http - Angular HttpClient for making HTTP requests
   * @param postsService - Custom Posts service for CRUD operations
   */
  constructor(private http: HttpClient, private postsService: Posts) {}

  /**
   * Angular lifecycle hook that runs after component initialization
   * Automatically fetches users and posts data when component loads
   */
  ngOnInit() {
    this.fetchUsers();
    this.fetchPosts();
  }

  /**
   * Fetches users data from JSONPlaceholder API
   * Sets loading state and handles both success and error scenarios
   * Updates the users array with fetched data
   */
  fetchUsers() {
    this.loading = true;
    this.error = null;
    
    this.http.get<User[]>('https://jsonplaceholder.typicode.com/users')
      .subscribe({
        next: (users) => {
          this.users = users;
          this.loading = false;
        },
        error: (err) => {
          this.error = 'Failed to load users. Please try again.';
          this.loading = false;
          console.error('Error fetching users:', err);
        }
      });
  }

  /**
   * Refreshes the users data by calling fetchUsers method
   * Useful for manual refresh triggered by user interaction
   */
  refreshUsers() {
    this.fetchUsers();
  }

  // Posts service methods
  /**
   * Fetches posts data using the Posts service
   * Limits display to first 10 posts for better performance
   * Manages loading state and error handling for posts section
   */
  fetchPosts() {
    this.postsLoading = true;
    this.postsError = null;
    
    this.postsService.getPosts().subscribe({
      next: (posts) => {
        this.posts = posts.slice(0, 10); // Show first 10 posts only
        this.postsLoading = false;
      },
      error: (err) => {
        this.postsError = 'Failed to load posts. Please try again.';
        this.postsLoading = false;
        console.error('Error fetching posts:', err);
      }
    });
  }

  /**
   * Refreshes the posts data by calling fetchPosts method
   * Useful for manual refresh triggered by user interaction
   */
  refreshPosts() {
    this.fetchPosts();
  }

  /**
   * Toggles the visibility of the create post form
   * Resets form data when hiding the form to ensure clean state
   */
  toggleCreateForm() {
    this.showCreateForm = !this.showCreateForm;
    if (!this.showCreateForm) {
      this.resetForm();
    }
  }

  /**
   * Creates a new post using the Posts service
   * Validates form data before submission
   * Updates local posts array and provides user feedback
   */
  createPost() {
    if (!this.newPost.title || !this.newPost.body) {
      alert('Please fill in both title and body');
      return;
    }

    this.postsService.createPost(this.newPost).subscribe({
      next: (createdPost) => {
        // Add to the beginning of posts array for demo
        this.posts.unshift(createdPost);
        this.resetForm();
        this.showCreateForm = false;
        alert('Post created successfully!');
      },
      error: (err) => {
        console.error('Error creating post:', err);
        alert('Failed to create post. Please try again.');
      }
    });
  }

  /**
   * Deletes a post by ID using the Posts service
   * Shows confirmation dialog before deletion
   * Updates local posts array and provides user feedback
   * @param id - The unique identifier of the post to delete
   */
  deletePost(id: number) {
    if (confirm('Are you sure you want to delete this post?')) {
      this.postsService.deletePost(id).subscribe({
        next: () => {
          this.posts = this.posts.filter(post => post.id !== id);
          alert('Post deleted successfully!');
        },
        error: (err) => {
          console.error('Error deleting post:', err);
          alert('Failed to delete post. Please try again.');
        }
      });
    }
  }

  /**
   * Updates an existing post using the Posts service
   * Prompts user for new title and validates input
   * Updates local posts array and provides user feedback
   * @param post - The post object to update
   */
  updatePost(post: Post) {
    const newTitle = prompt('Enter new title:', post.title);
    if (newTitle && newTitle !== post.title) {
      const updatedPost = { ...post, title: newTitle };
      
      this.postsService.updatePost(updatedPost).subscribe({
        next: (updated) => {
          const index = this.posts.findIndex(p => p.id === post.id);
          if (index !== -1) {
            this.posts[index] = updated;
          }
          alert('Post updated successfully!');
        },
        error: (err) => {
          console.error('Error updating post:', err);
          alert('Failed to update post. Please try again.');
        }
      });
    }
  }

  /**
   * Resets the new post form to its initial state
   * Private method used internally for form management
   */
  private resetForm() {
    this.newPost = {
      title: '',
      body: '',
      userId: 1
    };
  }
}
