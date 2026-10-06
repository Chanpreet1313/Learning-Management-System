import session from "express-session";
import SequelizeStore from "connect-session-sequelize";
import sequelize from "./database.js";

const SequelizeSessionStore = SequelizeStore(session.Store);

const sessionStore = new SequelizeSessionStore({
    db: sequelize,
    checkExpirationInterval: 15 * 60 * 1000, // clean expired sessions every 15 min
    expiration: 24 * 60 * 60 * 1000 // 1 day
});

export default sessionStore;