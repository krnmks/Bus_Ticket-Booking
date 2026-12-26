import { Server } from "socket.io";

let io;

export default function socketConnection(server) {
  io = new Server(server, {
    cors: {
      origin: process.env.CLIENT_URL,
      methods: ["GET", "POST"],
      credentials: true,
    },
  });

  io.on("connection", (socket) => {
    socket.on("join-trip", (tripId) => {
      socket.join(`trip-${tripId}`);
      console.log(`Client joined room trip-${tripId}`);
    });

    socket.on("leave-trip", (tripId) => {
      socket.leave(`trip-${tripId}`);
      console.log(`Client left room trip-${tripId}`);
    });

    socket.on("disconnect", () => {
      console.log("Client disconnected");
    });
  });

  return io;
}

export { io };
