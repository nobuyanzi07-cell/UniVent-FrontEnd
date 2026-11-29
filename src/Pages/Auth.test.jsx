import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { AuthProvider } from "../context/AuthContext.jsx";
import * as authApi from "../services/authApi.js";
import Auth from "./Auth.jsx";

vi.mock("../services/authApi.js", () => ({
  login: vi.fn(),
  register: vi.fn(),
  fetchMe: vi.fn(),
}));

function renderAuth(url = "/auth") {
  return render(
    <MemoryRouter initialEntries={[url]}>
      <AuthProvider>
        <Auth />
      </AuthProvider>
    </MemoryRouter>
  );
}

beforeEach(() => {
  vi.clearAllMocks();
  window.localStorage.clear();
});

describe("Auth page", () => {
  it("shows the login form by default", () => {
    renderAuth("/auth");
    expect(
      screen.getByRole("heading", { name: /welcome back/i })
    ).toBeInTheDocument();
    expect(screen.getByLabelText(/email/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/password/i)).toBeInTheDocument();
  });

  it("switches to signup form", async () => {
    renderAuth("/auth");
    await userEvent.click(screen.getByRole("button", { name: /sign up/i }));
    expect(
      screen.getByRole("heading", { name: /create account/i })
    ).toBeInTheDocument();
    expect(screen.getByLabelText(/full name/i)).toBeInTheDocument();
  });

  it("opens the signup form from /auth?mode=signup", () => {
    renderAuth("/auth?mode=signup");
    expect(
      screen.getByRole("heading", { name: /create account/i })
    ).toBeInTheDocument();
  });

  it("switches back to login", async () => {
    renderAuth("/auth?mode=signup");
    await userEvent.click(screen.getByRole("button", { name: /log in/i }));
    expect(
      screen.getByRole("heading", { name: /welcome back/i })
    ).toBeInTheDocument();
  });

  it("logs in and stores the token", async () => {
    authApi.login.mockResolvedValue({
      token: "abc123",
      user: { id: 1, name: "Nathan", email: "nathan@example.com" },
    });
    renderAuth("/auth");
    await userEvent.type(screen.getByLabelText(/email/i), "nathan@example.com");
    await userEvent.type(screen.getByLabelText(/password/i), "password123");
    await userEvent.click(screen.getByRole("button", { name: /^log in$/i }));

    await waitFor(() =>
      expect(authApi.login).toHaveBeenCalledWith({
        email: "nathan@example.com",
        password: "password123",
      })
    );
    await waitFor(() =>
      expect(window.localStorage.getItem("univent.token")).toBe("abc123")
    );
  });

  it("shows the API's message when login fails", async () => {
    authApi.login.mockRejectedValue(
      Object.assign(new Error("Invalid email or password."), {
        status: 401,
        fields: {},
      })
    );
    renderAuth("/auth");
    await userEvent.type(screen.getByLabelText(/email/i), "nathan@example.com");
    await userEvent.type(screen.getByLabelText(/password/i), "wrong-password");
    await userEvent.click(screen.getByRole("button", { name: /^log in$/i }));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Invalid email or password."
    );
    expect(window.localStorage.getItem("univent.token")).toBeNull();
  });

  it("shows field errors from the API on signup", async () => {
    authApi.register.mockRejectedValue(
      Object.assign(new Error("Please fix the highlighted fields."), {
        status: 409,
        fields: { email: "An account with this email already exists." },
      })
    );
    renderAuth("/auth?mode=signup");
    await userEvent.type(screen.getByLabelText(/full name/i), "Nathan");
    await userEvent.type(screen.getByLabelText(/email/i), "nathan@example.com");
    await userEvent.type(screen.getByLabelText(/password/i), "password123");
    await userEvent.click(screen.getByRole("button", { name: /create account/i }));

    expect(
      await screen.findByText("An account with this email already exists.")
    ).toBeInTheDocument();
  });
});
