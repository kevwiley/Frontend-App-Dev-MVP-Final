
import { describe, test, expect, beforeEach, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import App from "../App";

vi.mock("../services/tvService", () => ({
  getPopularShows: vi.fn().mockResolvedValue([
    {
      id: 123,
      title: "The Test Show",
      rating: "8.5",
      year: "2024",
      poster: "",
      description: "A test show.",
    },
  ]),
  getPopularPeople: vi.fn().mockResolvedValue([
    {
      id: 456,
      name: "Pedro Pascal",
      known_for_department: "Acting",
      profile_path: null,
    },
  ]),
  getTVGenres: vi.fn().mockResolvedValue([]),
  getShowsByGenre: vi.fn().mockResolvedValue([]),
}));

//mock authentication service
const authMocks = vi.hoisted(() => ({
  session: null,
  loginUser: vi.fn(),
  logoutUser: vi.fn(),
  registerUser: vi.fn(),
  getCurrentSession: vi.fn(),
  getAllUsers: vi.fn(),
  createAdminAccount: vi.fn(),
  updateUserWatchlist: vi.fn(),
  updateUserFollowedActors: vi.fn(),
}));

vi.mock("../services/authService", () => ({
  loginUser: authMocks.loginUser,
  logoutUser: authMocks.logoutUser,
  registerUser: authMocks.registerUser,
  getCurrentSession: authMocks.getCurrentSession,
  getAllUsers: authMocks.getAllUsers,
  createAdminAccount: authMocks.createAdminAccount,
  updateUserWatchlist: authMocks.updateUserWatchlist,
  updateUserFollowedActors: authMocks.updateUserFollowedActors,
}));

describe("TVLibrary Tests", () => {
  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
    window.history.pushState({}, "", "/");

    authMocks.session = null;

    authMocks.getCurrentSession.mockImplementation(
      () => authMocks.session
    );

    authMocks.loginUser.mockImplementation(async (username) => ({
      user: {
        id: "test-user-1",
        username,
        role: "user",
        watchlist: [],
        followedActors: [],
      },
      token: "test-token",
      expiresAt: Date.now() + 3600000,
    }));

    authMocks.loginUser.mockClear();
    authMocks.logoutUser.mockClear();
    authMocks.getAllUsers.mockReturnValue([]);
  });

  //test application is rendered
  test("renders the application", async () => {
    render(<App />);
    expect(await screen.findByText("The Test Show")).toBeInTheDocument();
  });

  //tests show cards show up
  test("displays show cards", async () => {
    render(<App />);

    expect(await screen.findByText("The Test Show")).toBeInTheDocument();
    expect(screen.getByText(/8\.5/)).toBeInTheDocument();
  });

  //test home page displays
  test("displays the home page", async () => {
    render(<App />);
    expect(await screen.findByText("The Test Show")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /home/i })).toBeInTheDocument();
  });

  //test navigation display links show up
  test("displays navigation links", () => {
    render(<App />);
    expect(screen.getByRole("link", { name: /explore/i })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /genres/i })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /actors/i })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /watchlist/i })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /following/i })).toBeInTheDocument();
  });

  //test to see if users can use button to add show to watchlist
  test("allows users to add a show to their watchlist", async () => {
    authMocks.session = {
      user: {
        id: "test-user-1",
        username: "testuser",
        role: "user",
        watchlist: [],
        followedActors: [],
      },
      token: "test-token",
      expiresAt: Date.now() + 3600000,
    };

    render(<App />);
    await screen.findByText("The Test Show");

    fireEvent.click(screen.getByRole("button", { name: /watchlist/i }));
    fireEvent.click(screen.getByRole("link", { name: /watchlist/i }));

    expect(await screen.findByText("The Test Show")).toBeInTheDocument();
  });

  //test if user can use button to follow an actor
  test("allows users to follow an actor", async () => {
    authMocks.session = {
      user: {
        id: "test-user-1",
        username: "testuser",
        role: "user",
        watchlist: [],
        followedActors: [],
      },
      token: "test-token",
      expiresAt: Date.now() + 3600000,
    };

    render(<App />);
    fireEvent.click(screen.getByRole("link", { name: /actors/i }));

    expect(await screen.findByText("Pedro Pascal")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Follow" }));

    expect(screen.getByRole("button", { name: "Following" })).toBeInTheDocument();
  });

  //tests protected routes redirect logged-out users
  test("redirects logged-out users from protected pages to login", async () => {
    render(<App />);

    fireEvent.click(screen.getByRole("link", { name: /watchlist/i }));

    expect(await screen.findByRole("heading", { name: /log in/i })).toBeInTheDocument();
  });

  //tests successful login updates authentication state
  test("logs in a user and displays their username", async () => {
    render(<App />);

    fireEvent.click(screen.getByRole("link", { name: /login/i }));

    fireEvent.change(screen.getByLabelText(/username/i), {
      target: { value: "testuser" },
    });

    fireEvent.change(screen.getByLabelText(/password/i), {
      target: { value: "password123" },
    });

    fireEvent.click(screen.getByRole("button", { name: /log in/i }));

    expect(await screen.findByText("testuser")).toBeInTheDocument();

    expect(authMocks.loginUser).toHaveBeenCalledWith(
      "testuser",
      "password123"
    );
  });

  //test regular users cannot access the admin dashboard
  test("prevents regular users from accessing the admin page", async () => {
    authMocks.session = {
      user: {
        id: "test-user-1",
        username: "regularuser",
        role: "user",
        watchlist: [],
        followedActors: [],
      },
      token: "test-token",
      expiresAt: Date.now() + 3600000,
    };

    window.history.pushState({}, "", "/admin");

    render(<App />);

    expect(await screen.findByText("The Test Show")).toBeInTheDocument();

    expect(screen.queryByRole("heading", { name: /admin dashboard/i })).not.toBeInTheDocument();
  });

  //tests invalid login displays an error
  test("displays an error when login fails", async () => {
    authMocks.loginUser.mockRejectedValue(
      new Error("Invalid username or password.")
    );

    render(<App />);

    fireEvent.click(screen.getByRole("link", { name: /login/i }));

    fireEvent.change(screen.getByLabelText(/username/i), {
      target: { value: "wronguser" },
    });

    fireEvent.change(screen.getByLabelText(/password/i), {
      target: { value: "wrongpassword" },
    });

    fireEvent.click(screen.getByRole("button", { name: /log in/i }));

    expect(await screen.findByRole("alert")).toHaveTextContent("Invalid username or password.");
  });
});
