import { describe, expect, it, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import RoleRoute from "./RoleRoute";
import { useAuth } from "./useAuth";

vi.mock("./useAuth", () => ({
  useAuth: vi.fn(),
}));

const renderProtected = (allowedRoles = ["admin"]) =>
  render(
    <MemoryRouter initialEntries={["/restricted"]}>
      <Routes>
        <Route
          path="/restricted"
          element={
            <RoleRoute allowedRoles={allowedRoles}>
              <div>Restricted content</div>
            </RoleRoute>
          }
        />
        <Route path="/dashboard/articles" element={<div>Articles fallback</div>} />
        <Route path="/auth/login" element={<div>Login fallback</div>} />
      </Routes>
    </MemoryRouter>,
  );

describe("RoleRoute", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renders children for an authorized role", () => {
    useAuth.mockReturnValue({
      user: { role: "admin" },
      loading: false,
      isAuthenticated: true,
    });

    renderProtected();
    expect(screen.getByText("Restricted content")).toBeInTheDocument();
  });

  it("redirects unauthorized authenticated users to the articles dashboard", () => {
    useAuth.mockReturnValue({
      user: { role: "author" },
      loading: false,
      isAuthenticated: true,
    });

    renderProtected();
    expect(screen.queryByText("Restricted content")).not.toBeInTheDocument();
    expect(screen.getByText("Articles fallback")).toBeInTheDocument();
  });

  it("redirects unauthenticated users to login", () => {
    useAuth.mockReturnValue({
      user: null,
      loading: false,
      isAuthenticated: false,
    });

    renderProtected();
    expect(screen.getByText("Login fallback")).toBeInTheDocument();
  });
});
