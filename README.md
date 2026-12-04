# TVLibrary

TVLibrary is a React-based web application that allows users to explore TV shows, discover popular actors, browse shows by genre, and create a personal watchlist. The application uses The Movie Database (TMDB) API to retrieve TV show and actor information.

Users can also create accounts, log in, manage personal watchlists, follow actors, and access role-based administrator features.

## Features

### TV Show Discovery

- **Explore TV Shows:** Browse popular TV shows and search for specific titles.
- **Browse by Genre:** View TV shows organized by genre.
- **Discover Actors:** Browse popular actors and search for people.
- **Follow Actors:** Follow and unfollow actors to keep track of them.
- **Show Details:** View additional information about TV shows through a details modal.

### User Accounts and Authentication

- **User Registration:** Create an account with a unique username and password.
- **User Login:** Log in using registered account credentials.
- **Logout:** End the current session and clear stored session information.
- **Password Validation:** Require passwords to meet minimum length and character requirements.
- **Password Hashing:** Use PBKDF2 with SHA-256 and unique salts to hash passwords before storing them.
- **Authentication State:** Manage login status and user information through React Context API.
- **Protected Routes:** Require authentication to access personal watchlists and followed actors.
- **User-Specific Data:** Maintain separate watchlists and followed actor lists for each registered account.

### Administrator Features

- **Admin Account Creation:** Create administrator accounts through the admin setup page.
- **Role-Based Access:** Use account roles to distinguish regular users from administrators.
- **Protected Admin Dashboard:** Restrict access to the administrator dashboard to accounts with the admin role.
- **User Management Overview:** View registered users, their roles, watchlist counts, and followed actor counts.
- **User Details:** Expand user information to view saved shows and followed actors.

### Security Features and Considerations

- **Input Validation:** Validate usernames and passwords during registration and login.
- **Password Protection:** Store password hashes and salts instead of plaintext passwords.
- **XSS Prevention Practices:** Use React's standard text rendering and avoid unsafe HTML rendering with untrusted content.
- **Session Cleanup:** Clear session information when users log out or their sessions expire.
- **CSRF Considerations:** Use session storage for authentication rather than automatically submitted authentication cookies.

## Pages and Routes

- **Home (`/`):** Displays popular TV shows and featured content.
- **Explore (`/explore`):** Browse popular TV shows and search for specific titles.
- **Genres (`/genres`):** Browse available TV show genres.
- **Genre Shows (`/genres/:genreId`):** View TV shows belonging to a selected genre.
- **Actors (`/actors`):** Browse popular actors and search for people.
- **Register (`/register`):** Create a new regular user account.
- **Login (`/login`):** Log in to an existing account.
- **Watchlist (`/watchlist`):** View and manage saved TV shows. Requires authentication.
- **Following (`/following`):** View actors you have chosen to follow. Requires authentication.
- **Admin Setup (`/admin-setup`):** Create an administrator account.
- **Admin Dashboard (`/admin`):** View registered users and their saved information. Requires administrator access.
- **Not Found (`*`):** Handles routes that do not exist.

## Technologies Used

- React
- JavaScript
- Vite
- React Router
- React Context API
- CSS
- TMDB API
- Web Crypto API (PBKDF2 and SHA-256 password hashing)
- Vitest
- React Testing Library
- jsdom

## Prerequisites

- Node.js installed.
- A TMDB API key.

## Installation and Setup

### 1. Clone the Repository

Clone the project to your local machine:

```
git clone YOUR_REPOSITORY_URL
```

### 2. Install Dependencies

Install the required dependencies:

```
npm install
```

### 3. Configure the TMDB API Key

The application requires a TMDB API key to retrieve TV show and actor information.

1. Create an account at https://www.themoviedb.org/.
2. Obtain an API key from your account settings.
3. Create a file named `.env` in the project's root directory.
4. Add your API key:

```
VITE_TMDB_API_KEY=your_api_key_here
```

### 4. Start the Development Server

Run:

```
npm run dev
```

Vite will provide a local URL, open the URL in your browser to use TVLibrary.

## Running Tests

TVLibrary uses Vitest and React Testing Library for testing.

To run tests:

```
npm run test:run
```

To run tests in watch mode:

```
npm test
```

## Authentication Notes

- New users can register through the registration page.
- Existing users can log in through the login page.
- Each account maintains its own watchlist and followed actors.
- Users must be logged in to access their personal lists.
-Administrator accounts can tested via /admin-setup.
- Administrator accounts can access the Admin Dashboard.
- Sessions expire after one hour or when the user logs out.
- Closing the browser tab ends the session because session storage is used.
