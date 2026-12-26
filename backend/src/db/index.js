import { DB_NAME } from "../constants.js";
import { Sequelize } from "sequelize";
import dns from "dns";
import pg from "pg";

const sequelize = new Sequelize(process.env.DATABASE_URL, {
  dialect: "postgres",
  logging: false,
  dialectModule: pg,
  pool: {
    max: 5,
    min: 0,
    acquire: 30000,
    idle: 10000,
  },
  dialectOptions: {
    ssl: {
      require: true,
      rejectUnauthorized: false,
    },
  },
});

const connectDB = async () => {
  try {
    await sequelize.authenticate();
    await sequelize.sync({ alter: true });
    console.log("Database connected successfully");
  } catch (error) {
    console.log("Postgres connection error : ", error);
    process.exit(1);
  }
};

export { sequelize, connectDB };
