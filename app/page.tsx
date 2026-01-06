"use client";

import { Radio, Users, Clock } from "lucide-react";
import Image from "next/image";
import { useState, useEffect, useRef } from "react";
import Hls from "hls.js";

export default function Home() {
  const [currentTime, setCurrentTime] = useState<string>("");
  const [viewerCount] = useState(0);
  const [isLive, setIsLive] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);

  const STREAM_URL = "http://localhost:8080/live/stream/index.m3u8";

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setCurrentTime(
        now.toLocaleTimeString("th-TH", {
          hour: "2-digit",
          minute: "2-digit",
        })
      );
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    let hls: Hls | null = null;

    const initPlayer = () => {
      if (Hls.isSupported()) {
        hls = new Hls({
          enableWorker: true,
          lowLatencyMode: true,
        });

        hls.loadSource(STREAM_URL);
        hls.attachMedia(video);

        hls.on(Hls.Events.MANIFEST_PARSED, () => {
          setIsLive(true);
          video.play().catch(() => {});
        });

        hls.on(Hls.Events.ERROR, (_, data) => {
          if (data.fatal) {
            setIsLive(false);
            // Retry after 3 seconds
            setTimeout(initPlayer, 3000);
          }
        });
      } else if (video.canPlayType("application/vnd.apple.mpegurl")) {
        // Safari native HLS support
        video.src = STREAM_URL;
        video.addEventListener("loadedmetadata", () => {
          setIsLive(true);
          video.play().catch(() => {});
        });
        video.addEventListener("error", () => {
          setIsLive(false);
          setTimeout(initPlayer, 3000);
        });
      }
    };

    initPlayer();

    return () => {
      if (hls) {
        hls.destroy();
      }
    };
  }, []);

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <header className="border-b border-gray-100 bg-white sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-4 py-3">
          <div className="flex items-center justify-between">
            {/* Logo */}
            <div className="flex items-center gap-3">
              <Image
                src="/logo.png"
                alt="Ummah Channel"
                width={48}
                height={48}
                className="rounded-lg"
              />
              <div>
                <h1 className="text-lg font-semibold text-gray-900">
                  Ummah Channel
                </h1>
                <p className="text-xs text-gray-500">Live Streaming</p>
              </div>
            </div>

            {/* Status */}
            <div className="flex items-center gap-5">
              <div className="flex items-center gap-2 text-gray-500">
                <Clock className="w-4 h-4" />
                <span className="text-sm">{currentTime}</span>
              </div>
              <div className="flex items-center gap-2 text-gray-500">
                <Users className="w-4 h-4" />
                <span className="text-sm">{viewerCount}</span>
              </div>
              {isLive ? (
                <div className="flex items-center gap-2 px-3 py-1 bg-red-50 rounded-full">
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500"></span>
                  </span>
                  <span className="text-red-600 font-medium text-xs">LIVE</span>
                </div>
              ) : (
                <div className="flex items-center gap-2 px-3 py-1 bg-gray-100 rounded-full">
                  <span className="relative flex h-2 w-2">
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-gray-400"></span>
                  </span>
                  <span className="text-gray-500 font-medium text-xs">OFFLINE</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto px-4 py-6">
        {/* Live Stream Player */}
        <div className="relative">
          {/* Video Container */}
          <div className="relative aspect-video bg-gray-900 rounded-lg overflow-hidden shadow-lg">
            {/* Video Player */}
            <video
              ref={videoRef}
              id="live-player"
              className="w-full h-full object-contain"
              controls
              autoPlay
              muted
              playsInline
            />

            {/* Offline Overlay */}
            {!isLive && (
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-gray-900">
                <Radio className="w-12 h-12 text-gray-600 mb-3" />
                <h2 className="text-lg font-medium text-gray-400 mb-1">
                  ออฟไลน์
                </h2>
                <p className="text-gray-500 text-sm">
                  ขณะนี้ยังไม่มีการถ่ายทอดสด
                </p>
              </div>
            )}
          </div>

          {/* Stream Info */}
          <div className="mt-4 p-4 bg-gray-50 rounded-lg">
            <h2 className="text-base font-medium text-gray-900 mb-1">
              รายการถ่ายทอดสด
            </h2>
            <p className="text-gray-600 text-sm">
              ยินดีต้อนรับสู่ Ummah Channel
            </p>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-gray-100 mt-auto">
        <div className="max-w-6xl mx-auto px-4 py-4">
          <p className="text-center text-gray-400 text-xs">
            © 2026 Ummah Channel
          </p>
        </div>
      </footer>
    </div>
  );
}
