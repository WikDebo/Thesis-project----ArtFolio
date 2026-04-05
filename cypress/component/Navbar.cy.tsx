import React from "react";
import { mount } from "@cypress/react";
import { MemoryRouter } from "react-router-dom";
import Navbar from "../../src/components/Navbar";
import AuthContext, { IAuthContext } from "../../src/context/AuthContext";
import NotificationService from "../../src/services/notifications.service";

// Mock notifications
const mockNotifications = [
  { id: "n1", message: "New_follow", read: false },
  { id: "n2", message: "New_like", read: true },
];

describe("Navbar - Logged-in User", () => {
  beforeEach(() => {
    // Stub the getNotifications method for the logged-in user
    cy.stub(NotificationService, "getNotifications").resolves(
      mockNotifications,
    );
  });

  it("renders username, avatar, notifications, and dropdown links", () => {
    const authContextValue: IAuthContext = {
      currentUser: {
        id: 1,
        username: "Rose",
        email: "rose@example.com",
        profilephoto: undefined,
        roles: ["ROLE_USER"],
        accessToken: "fake-access-token",
        refreshToken: "fake-refresh-token",
      },
      setCurrentUser: cy.stub().as("setCurrentUserFn"),
      logout: cy.stub().as("logoutFn"),
    };
    mount(
      <AuthContext.Provider value={authContextValue}>
        <MemoryRouter>
          <Navbar />
        </MemoryRouter>
      </AuthContext.Provider>,
    );

    // Username and avatar
    cy.contains("Rose").should("exist");
    cy.get("img[alt='avatar']").should("exist");

    // Open dropdown menu
    cy.get(".dropdown-menu").click();

    // Dropdown links
    cy.contains("My Profile").should("exist");
    cy.contains("My Portfolio").should("exist");
    cy.contains("My Gallery").should("exist");
    cy.contains("Settings").should("exist");
    cy.contains("Log out").should("exist");

    // Logout
    cy.contains("Log out").click();
    cy.get("@logoutFn").should("have.been.called");
  });
});
