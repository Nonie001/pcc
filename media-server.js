const NodeMediaServer = require("node-media-server");

const config = {
  rtmp: {
    port: 1935,
    chunk_size: 60000,
    gop_cache: true,
    ping: 30,
    ping_timeout: 60,
  },
  http: {
    port: 8080,
    allow_origin: "*",
    mediaroot: "./media",
  },
  trans: {
    ffmpeg: "ffmpeg", // ต้องติดตั้ง ffmpeg
    tasks: [
      {
        app: "live",
        hls: true,
        hlsFlags: "[hls_time=2:hls_list_size=3:hls_flags=delete_segments]",
        hlsKeep: false,
      },
    ],
  },
};

const nms = new NodeMediaServer(config);
nms.run();

console.log("===========================================");
console.log("   Ummah Channel Media Server Started");
console.log("===========================================");
console.log("");
console.log("OBS Settings:");
console.log("  Server: rtmp://localhost:1935/live");
console.log("  Stream Key: stream");
console.log("");
console.log("HLS URL: http://localhost:8080/live/stream/index.m3u8");
console.log("===========================================");
