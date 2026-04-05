const credentials = {
  UserType1: {
    login: "Paul",
    password: "newuser1",
  },
};

const logInTheUser = ({ login, password }: { login: string; password: string }) => {
  cy.get('[data-cy=login]').clear().type(login);
  cy.get('[data-cy=password]').clear().type(password);
  cy.get('[data-cy=loginSubmit]').click();
};

describe("Login Modal", () => {
  beforeEach(() => {
    cy.visit("/login"); // or wherever your modal opens from
  });
it("shows error on invalid login", () => {
    logInTheUser({ login: "wronguser", password: "wrongpass" });
    cy.contains("Username or password is wrong").should("exist");
  });
  it("logs in successfully", () => {
    logInTheUser(credentials.UserType1);
    cy.contains("ArtFolio").should("exist"); // confirm landing page / nav after login
  });

});

describe("Gallery Upload with Description and Alt", () => {
  beforeEach(() => {
  cy.visit("/login");
  cy.get('[data-cy=login]').should("be.visible"); // wait until username input is visible
  logInTheUser(credentials.UserType1);
    cy.contains("ArtFolio").should("exist"); // confirm landing page / nav after login
  });
   

  it("uploads an image with default caption and alt text", () => {  
    const altText = "Yellow background";
    const caption = "This is my first photo";
    
    cy.contains("Popular now").should("exist");
    cy.visit("/profile/gallery");

    cy.get('[data-cy=fileInput]').selectFile('cypress/fixtures/sample.jpg');

    cy.get('[data-cy=captionInput]').clear().type(caption);
    cy.get('[data-cy=altInput]').clear().type(altText);

    cy.get('[data-cy=uploadSubmit]').click();
    cy.get('[data-cy=galleryGrid] img')
      .should("have.length.greaterThan", 0)
      .and("be.visible");
    
  });
});
describe("The Home Page", () => {
  beforeEach(() => {
   cy.visit("/login");

  // Wait for login modal to appear
  cy.get('[data-cy=login]').should("be.visible"); // wait until username input is visible

  // Perform login
  logInTheUser(credentials.UserType1);
    cy.contains("ArtFolio").should("exist"); // confirm landing page / nav after login
  });

  it("successfully loads", () => {
    cy.contains("Popular now").should("exist");
  });

  it("loads popular posts", () => {
    // Wait for posts to load (if async)
    cy.get(".feed-grid").should("exist");
    cy.get(".feed-grid").children().should("have.length.greaterThan", 0);
  });

  it("pagination works if enough posts", () => {
    cy.get(".feed-grid").then(($grid) => {
      const postCount = $grid.children().length;

      if (postCount >= 20) {
        // Only click page 2 if there are enough posts
        cy.get(".home__pagination button").contains("2").click();

        // Verify URL or content change
        cy.url().should("include", "page=2");
        cy.get(".feed-grid").children().should("have.length.greaterThan", 0);
      } else {
        // If fewer than 20 posts, pagination shouldn't exist
        cy.get(".home__pagination button").should("not.exist");
      }
    });
  });
});


