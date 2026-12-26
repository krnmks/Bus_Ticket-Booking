import app from "./app.js";
import { connectDB } from "./db/index.js";
import socketConnection from "./sockets/socket.js";
import dotenv from "dotenv";

dotenv.config();

connectDB()
  .then(() => {
    const PORT = process.env.PORT || 8000;

    const server = app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });

    // socketConnection(server);
    const io = socketConnection(server);
  })
  .catch((err) => console.log("DATABASE connection failed ", err));
