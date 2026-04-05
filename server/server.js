const express = require("express");
const cors = require("cors");
const db = require("./src/models");
const path = require("path");
const app = express();

const corsOptions = {
  origin: "http://localhost:5173"
/// origin: "http://localhost:8080"
};

global.__basedir = __dirname;

app.use("/uploads", express.static(path.join(__dirname, "resources/static/assets/uploads")));

app.use(cors(corsOptions));

// parse requests of content-type - application/json
app.use(express.json());
// parse requests of content-type - application/x-www-form-urlencoded
app.use(express.urlencoded({ extended: true }));

// simple route
app.get("/", (req, res) => {
  res.json({ message: "App server is working." });
});

// routes
require('./src/routes/auth.routes')(app);
require('./src/routes/user.routes')(app);

const galleryRoutes = require('./src/routes/gallery.routes');
app.use('/api/gallery', galleryRoutes); // <-- mount the router under /gallery
const portfolioRoutes = require('./src/routes/portfolio.routes');
app.use('/api/portfolio', portfolioRoutes); // <-- mount the router under /gallery
const connectionRoutes = require('./src/routes/connections.routes');
app.use('/api/connection', connectionRoutes); // <-- mount the router under /connections
const likesRoutes = require("./src/routes/likes.routes");
app.use('/api/likes', likesRoutes);
const feedRoutes = require("./src/routes/feed.routes");
app.use("/api/feed", feedRoutes);
const searchRoutes = require("./src/routes/search.routes");
app.use('/api/', searchRoutes);
const notificationRoutes = require("./src/routes/notifications.routes");
app.use("/api/notifications", notificationRoutes);
const Roles = db.roles;

/*db.sequelize.sync({force: true}).then(() => {
  console.log('Drop and Resync Db');
  initial();
});
/ after finishing db.sequelize.sync();*/ 
db.sequelize.sync({ alter: true });
async function initial() {
  await Roles.bulkCreate(
    [
      { id: 1, name: "user" },
      { id: 2, name: "admin" },
    ],
    { ignoreDuplicates: true } // prevents crash if rerun
  );
await db.notificationsTemplate.bulkCreate([
  {
    title: "New Like",
    description: "Someone liked your photo",
    sourceType: "like",
    type: "new_like",
    content: "liked your photo"
  },
  {
    title: "New Follower",
    description: "Someone followed you",
    sourceType: "follow",
    type: "new_follower",
    content: "started following you"
  }
], { ignoreDuplicates: true });
}


// set port, listen for requests
const PORT = process.env.PORT || 8080;
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}.`);
});