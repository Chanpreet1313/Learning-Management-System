import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import csrf from "csurf";
import dotenv from "dotenv";
import sequelize from "./config/database.js";
// import { connectdb } from "./config/connection.js";
import sessionStore from "./config/sessionStore.js";
import session from "express-session";
import { globalMiddleware } from "./middlewares/globalmiddleware.js";
// import MongoStore from "connect-mongo";
import flash from "connect-flash";
import cookieParser from "cookie-parser";
import { homeRouter } from "./Routes/homeRoutes.js";
import { authRouter } from "./Routes/authRoutes.js";
import { adminRouter } from "./Routes/adminRoutes.js";
import { studentRouter } from "./Routes/studentRoutes.js";
import { instructorRouter } from "./Routes/instructorRoutes.js";
import methodOverride from "method-override";
import passport from "./config/passport.js";
import { isStudent, isInstructor, isAdmin } from "./middlewares/authMiddleware.js";
dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

const filename = fileURLToPath(import.meta.url);
const dirname = path.dirname(filename);

app.set("trust proxy", "loopback");

app.use(express.urlencoded({ extended: true }));
app.use(express.json());

app.use(cookieParser());

app.use(express.static(path.join(dirname, "public")));

app.set("view engine", "ejs");
app.set("views", path.join(dirname, "views"));

app.use(
   session({
      secret: process.env.SESSION_SECRET,
      resave: false,
      saveUninitialized: false,
      store: sessionStore,
      cookie: {
         maxAge: 1000 * 60 * 60 * 24 // 1 day
      }
   })
);
app.use(methodOverride("_method"));


app.use(passport.initialize());
app.use(passport.session());
app.use(csrf());
app.use((req, res, next) => {
   res.locals.csrfToken = req.csrfToken();
   next();
});

app.use(flash());

app.use(globalMiddleware);

app.use("/", homeRouter);

app.use("/auth", authRouter);
app.use("/admin", isAdmin, adminRouter);

app.use("/student", isStudent, studentRouter);
app.use("/instructor", isInstructor, instructorRouter);

// app.use("/teacher", teacherRoutes);

// app.use("/admin", adminRoutes);

// app.use("/courses", courseRoutes);


app.use((req, res) => {

   res.status(404).send("Page Not Found");

});

async function createServer() {
   try {
      await sequelize.authenticate();

      console.log("Database Connected Successfully");

      await sequelize.sync();

      await sessionStore.sync();

      console.log("Tables Synced Successfully");

      app.listen(PORT, "127.0.0.1", () => {
         console.log(`Server is running at http://127.0.0.1:${PORT}`);
      });

   } catch (err) {
      console.error("Server Startup Error:", err);
      process.exit(1);
   }
}

createServer();