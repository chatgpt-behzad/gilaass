// socket-server.js

const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const cors = require("cors");

const app = express();
app.use(cors()); // اجازه دسترسی از دامنه‌های مختلف

const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: "http://localhost:3000", // فقط به اپلیکیشن نکست اجازه اتصال بده
    methods: ["GET", "POST"],
  },
});

io.on("connection", (socket) => {
  console.log("✅ A user connected via WebSocket");
  socket.on("disconnect", () => {
    console.log("❌ User disconnected");
  });
});

// یک API داخلی می‌سازیم تا سرور اصلی بتواند به آن پیام بفرستد
app.post("/broadcast-update", express.json(), (req, res) => {
  console.log(
    '📢 Received broadcast request. Emitting "refetch_vendor_dashboard".'
  );
  // یک رویداد به تمام کلاینت‌های متصل می‌فرستیم
  io.emit("refetch_vendor_dashboard");
  res.status(200).send("Update broadcasted");
});

const PORT = 3001;
server.listen(PORT, () => {
  console.log(`🟢 WebSocket server listening on port ${PORT}`);
});
