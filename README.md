# HelloWorldAngularApp

This project was generated using [Angular CLI](https://github.com/angular/angular-cli) version 20.1.4.

## About This Project

This is a simple Angular application that demonstrates a HelloWorld component with the following features:
- Custom HelloWorld component with styled HTML display
- Angular 18 with standalone components
- TypeScript integration
- Simple and clean component structure
- CSS styling for the HelloWorld message

## Project Structure

```
src/
├── app/
│   ├── hello-world/          # HelloWorld component
│   │   ├── hello-world.html  # Component template with HelloWorld message
│   │   ├── hello-world.css   # Component styles
│   │   └── hello-world.ts    # Component TypeScript code
│   ├── posts.ts              # Posts service with CRUD operations
│   ├── highlight.ts          # Custom highlight directive
│   ├── app.html              # Main app template
│   ├── app.css               # Main app styles
│   └── app.ts                # Main app component
└── main.ts                   # Application bootstrap
```

## Features

### 📦 Products Catalog
- Static product data with pricing
- Visual stock status indicators
- Green highlight effects on hover

### 👥 Users from API
- Real-time data from JSONPlaceholder API
- User information display (name, email, company, etc.)
- Clickable email links
- Coral/red highlight effects

### 📝 Posts Management (CRUD Operations)
- **Create**: Add new posts with title and content
- **Read**: Display posts in a responsive grid layout
- **Update**: Edit post titles inline
- **Delete**: Remove posts with confirmation
- **Service Integration**: Uses Angular service with full HTTP error handling

### 🎨 Custom Highlight Directive
- Hover highlighting for any HTML element
- Customizable highlight colors
- Smooth transitions and animations

## Services

### Posts Service (`posts.ts`)
A comprehensive Angular service providing full CRUD operations for posts:

```typescript
// Get all posts
getPosts(): Observable<Post[]>

// Create a new post
createPost(post: CreatePost): Observable<Post>

// Update existing post
updatePost(post: Post): Observable<Post>

// Delete a post
deletePost(id: number): Observable<any>

// Additional methods:
getPost(id: number): Observable<Post>
getPostsByUser(userId: number): Observable<Post[]>
patchPost(id: number, updates: Partial<Post>): Observable<Post>
```

**Features:**
- ✅ HTTP error handling with retry logic
- ✅ TypeScript interfaces for type safety
- ✅ Comprehensive JSDoc documentation
- ✅ RESTful API integration with JSONPlaceholder
- ✅ Observable-based reactive programming

## Development server

To start a local development server, run:

```bash
ng serve
```

Once the server is running, open your browser and navigate to `http://localhost:4200/`. The application will automatically reload whenever you modify any of the source files.

## Code scaffolding

Angular CLI includes powerful code scaffolding tools. To generate a new component, run:

```bash
ng generate component component-name
```

For a complete list of available schematics (such as `components`, `directives`, or `pipes`), run:

```bash
ng generate --help
```

## Building

To build the project run:

```bash
ng build
```

This will compile your project and store the build artifacts in the `dist/` directory. By default, the production build optimizes your application for performance and speed.

## Running unit tests

To execute unit tests with the [Karma](https://karma-runner.github.io) test runner, use the following command:

```bash
ng test
```

## Running end-to-end tests

For end-to-end (e2e) testing, run:

```bash
ng e2e
```

Angular CLI does not come with an end-to-end testing framework by default. You can choose one that suits your needs.

## Additional Resources

For more information on using the Angular CLI, including detailed command references, visit the [Angular CLI Overview and Command Reference](https://angular.dev/tools/cli) page.
