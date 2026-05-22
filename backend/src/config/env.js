require("dotenv").config();

const env = {
  port: process.env.PORT || 5000,
  db: {
    host: process.env.DB_HOST || "localhost",
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER || "taskboard_user",
    password: process.env.DB_PASSWORD || "taskboard_pass",
    database: process.env.DB_NAME || "taskboard"
  },
  jwtSecret: process.env.JWT_SECRET || "dev_secret_change_me",
  clientUrl: process.env.CLIENT_URL || "http://localhost:5173"
};

module.exports = env;
