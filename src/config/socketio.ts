import { Server as SocketIOServer } from "socket.io";
import { Server } from "http";

let io: SocketIOServer;

// Map of userId -> Set of socketIds
const userSockets = new Map<string, Set<string>>();

const setUpSocketIO = (server: Server) => {
  io = new SocketIOServer(server, {
    cors: {
      origin: "*",
      methods: ["GET", "POST"],
    },
  });

  io.on("connection", (socket) => {
    console.log("User connected to socket:", socket.id);

    // User joins with their userId
    socket.on("join", (userId: string) => {
      if (!userSockets.has(userId)) {
        userSockets.set(userId, new Set());
      }
      userSockets.get(userId)!.add(socket.id);
      socket.join(`user:${userId}`);
      console.log(`User ${userId} joined socket room`);
    });

    // Handle disconnect
    socket.on("disconnect", () => {
      // Remove socket from all user mappings
      for (const [userId, sockets] of userSockets.entries()) {
        if (sockets.has(socket.id)) {
          sockets.delete(socket.id);
          if (sockets.size === 0) {
            userSockets.delete(userId);
          }
          break;
        }
      }
      console.log("User disconnected:", socket.id);
    });
  });

  return io;
};

// Helper to emit notifications to a specific user
export const emitToUser = (userId: string, event: string, data: any) => {
  if (io) {
    io.to(`user:${userId}`).emit(event, data);
  }
};

export const isUserOnline = (userId: string): boolean => {
  return userSockets.has(userId) && userSockets.get(userId)!.size > 0;
};

export default setUpSocketIO;
