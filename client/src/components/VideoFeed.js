// src/components/VideoFeed.js
export default function VideoFeed() {
  return (
    <div className="rounded-xl overflow-hidden shadow-lg">
      <img
        src="http://127.0.0.1:5000/video_feed"
        alt="Video stream"
        className="w-full"
      />
    </div>
  );
}