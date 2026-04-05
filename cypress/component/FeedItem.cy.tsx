import { mount } from "@cypress/react";
import { MemoryRouter } from "react-router-dom";
import FeedItem from "../../src/components/FeedItem";
import AuthContext, { type IAuthContext } from "../../src/context/AuthContext";
import LikesService from "../../src/services/likes.service";

describe("FeedItem - Logged-in User", () => {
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

  const mockPost = {
    id: 100,
    user: {
      id: 2,
      username: "User",
      email: "user@example.com",
      profilephoto: undefined,
    },
    path: "/uploads/image1.png",
    caption: "My first photo on this app!",
    alt: "An image",
  };

  beforeEach(() => {
    // Stub LikesService methods inside a hook
    cy.stub(LikesService, "getLikeCount").resolves({ likeCount: 4 });
    cy.stub(LikesService, "checkLikeStatus").resolves({ isLiked: false });
    cy.stub(LikesService, "likeFile").resolves({});
    cy.stub(LikesService, "unlikeFile").resolves({});
  });

  it("renders post info, image, caption, likes, and like button", () => {
    mount(
      <AuthContext.Provider value={authContextValue}>
        <MemoryRouter>
          <FeedItem {...mockPost} />
        </MemoryRouter>
      </AuthContext.Provider>,
    );

    // User info
    cy.contains("User").should("exist");
    cy.get("img[alt='Profile photo of User']").should("exist");

    // Caption
    cy.contains("My first photo on this app!").should("exist");

    // Image
    cy.get("img[alt='An image']").should("exist");

    // Like count
    cy.contains("4 likes").should("exist");

    // Like button
    cy.contains("Like").should("exist").click();

    // After clicking, it should toggle
    cy.contains("Unlike").should("exist");

    // Click again to unlike
    cy.contains("Unlike").click();
    cy.contains("Like").should("exist");
  });
});
