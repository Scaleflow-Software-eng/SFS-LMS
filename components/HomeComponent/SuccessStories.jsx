import React, { useState, useEffect, useRef, useCallback } from "react";
import { Star, Quote, Play, Volume2, VolumeX } from "lucide-react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import FreeTrialForm from "@/components/PopUpForm/Free_Trial_Form";

const isYouTube = (url) =>
  url && (url.includes("youtube.com") || url.includes("youtu.be"));
const isDrive = (url) => url && url.includes("drive.google.com");
const isMP4 = (url) => url && url.match(/\.mp4(\?.*)?$/i);

const getEmbedSrc = (url) => {
  if (!url) return null;
  if (isMP4(url)) return url;
  if (isYouTube(url)) {
    let videoId = null;
    if (url.includes("youtube.com/watch?v="))
      videoId = url.split("v=")[1]?.split("&")[0];
    else if (url.includes("youtu.be/"))
      videoId = url.split("youtu.be/")[1]?.split("?")[0];
    if (videoId)
      return `https://www.youtube.com/embed/${videoId}?autoplay=1&mute=1&modestbranding=1&rel=0&enablejsapi=1`;
    return url;
  }
  if (isDrive(url)) {
    const match = url.match(/\/d\/([a-zA-Z0-9_-]+)/);
    if (match?.[1])
      return `https://drive.google.com/file/d/${match[1]}/preview`;
  }
  return url;
};

const STORIES = [
  {
    id: 1,
    name: "Megan",
    achievement: "Fluent in French in 6 months",
    quote:
      "Perfect for French learners! I joined My Language Guru's online classes to prepare for the TEF French exam, and it was one of the best choices I made. They helped me achieve a CLB 7 score.",
    flag: "🇫🇷",
    profession: "Software Engineer",
    videoUrl: "/assets/review1.mp4",
    rating: 4.9,
  },
  {
    id: 2,
    name: "Ahmed Hassan",
    achievement: "Passed DELE Spanish exam",
    quote:
      "I achieved my dream score and can now work in Barcelona! The teaching methodology was exceptional and the practice materials were incredibly helpful.",
    flag: "🇪🇸",
    profession: "Marketing Manager",
    videoUrl: "/assets/review3.mp4",
    rating: 5.0,
  },
  {
    id: 3,
    name: "Yavya",
    achievement: "Cracked the TEF for Canadian Immigration",
    quote:
      "Thanks to My Language Guru's focused TEF preparation, I scored CLB 8 in all modules and secured my PR. The practice material and simulated tests exactly matched the real exam.",
    flag: "🇫🇷",
    profession: "Aspiring Canadian Resident",
    videoUrl: "/assets/review2.mp4",
    rating: 4.8,
  },
  {
    id: 4,
    name: "Ayushi",
    achievement: "Cleared the TEF for Canadian Immigration",
    quote:
      "Thanks to My Language Guru's focused TEF preparation, I scored CLB 8 in all modules and secured my PR. The practice material and simulated tests exactly matched the real exam.",
    flag: "🇨🇦",
    profession: "Aspiring Canadian Resident",
    videoUrl:
      "https://drive.google.com/file/d/1rWerVybxhNYTw6od-mE0VEh8lIWV_pFG/view?usp=share_link",
    rating: 4.8,
  },
];

// Duplicate for seamless infinite loop (two full sets)
const CAROUSEL_ITEMS = [...STORIES, ...STORIES];

const VideoCard = ({
  story,
  index,
  isHovered,
  onHover,
  onUnmute,
  muted,
  videoRef,
  loadedVideos,
  setLoadedVideos,
}) => {
  const cardRef = useRef(null);
  const url = story.videoUrl;
  const embedSrc = getEmbedSrc(url);
  const isVideo = isMP4(url);
  const isEmbed = isYouTube(url) || isDrive(url);

  useEffect(() => {
    if (!cardRef.current || !isVideo) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting)
          setLoadedVideos((prev) => new Set([...prev, index]));
      },
      { threshold: 0.2, rootMargin: "50px" }
    );
    observer.observe(cardRef.current);
    return () => observer.disconnect();
  }, [index, isVideo, setLoadedVideos]);

  const tilt = index % 2 === 0 ? "-rotate-[1.5deg]" : "rotate-[1.5deg]";

  return (
    <div
      ref={cardRef}
      className={`flex-shrink-0 w-[85vw] sm:w-[380px] md:w-[400px] lg:w-[420px] px-2 sm:px-3`}
    >
      <article
        onMouseEnter={() => onHover(true)}
        onMouseLeave={() => onHover(false)}
        className={`group relative rounded-2xl overflow-visible transition-all duration-500 hover:scale-[1.03] hover:z-10 ${tilt} hover:rotate-0`}
      >
        {/* Gradient border wrapper (unique frame) */}
        <div className="relative p-[3px] sm:p-[4px] rounded-2xl bg-gradient-to-br from-blue-500 via-purple-500 to-indigo-600 shadow-xl">
          <div className="absolute inset-[3px] sm:inset-[4px] rounded-[14px] bg-white z-[1]" />
          <div className="relative z-[2] rounded-xl sm:rounded-2xl overflow-hidden bg-white">
            {/* Video in a "device" style frame with inner glow */}
            <div className="relative aspect-[4/3] overflow-hidden">
              <div className="absolute inset-0 rounded-t-xl sm:rounded-t-2xl ring-2 ring-white/30 ring-inset" />
              {loadedVideos.has(index) && url ? (
                isVideo ? (
                  <video
                    ref={(el) => {
                      if (videoRef) videoRef.current[index] = el;
                    }}
                    src={embedSrc}
                    loop
                    muted={!isHovered && muted}
                    playsInline
                    className="w-full h-full object-cover"
                  />
                ) : isEmbed ? (
                  <iframe
                    src={embedSrc}
                    className="w-full h-full pointer-events-none"
                    allow="autoplay; encrypted-media"
                    allowFullScreen
                    frameBorder="0"
                    title={story.name}
                  />
                ) : null
              ) : (
                <div className="w-full h-full bg-gradient-to-br from-blue-200 via-purple-200 to-indigo-200 flex items-center justify-center">
                  <Play className="w-12 h-12 text-white/70" />
                </div>
              )}

              {/* Top "notch" accent */}
              <div className="absolute top-0 left-1/2 -translate-x-1/2 w-24 h-1.5 sm:w-28 sm:h-2 bg-gray-800 rounded-b-full opacity-80" />

              {/* Flag badge */}
              <div className="absolute top-3 right-3 w-10 h-10 rounded-xl bg-white/90 backdrop-blur-sm flex items-center justify-center text-2xl shadow-lg border border-white/50">
                {story.flag}
              </div>

              {/* Mute toggle for MP4 */}
              {isVideo && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onUnmute();
                  }}
                  className="absolute bottom-3 left-3 w-9 h-9 rounded-full bg-black/50 backdrop-blur-sm flex items-center justify-center text-white hover:bg-black/70 transition-colors"
                  aria-label={muted ? "Unmute" : "Mute"}
                >
                  {muted ? (
                    <VolumeX className="w-4 h-4" />
                  ) : (
                    <Volume2 className="w-4 h-4" />
                  )}
                </button>
              )}

              {/* Gradient overlay bottom */}
              <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/60 to-transparent pointer-events-none" />
            </div>

            {/* Content below video */}
            <div className="p-4 sm:p-5 bg-gradient-to-b from-white to-gray-50/80">
              <div className="flex items-start justify-between gap-2 mb-2">
                <div>
                  <h3 className="font-bold text-gray-900 text-base sm:text-lg truncate">
                    {story.name}
                  </h3>
                  <p className="text-xs sm:text-sm text-gray-500 truncate">
                    {story.profession}
                  </p>
                </div>
                <div className="flex gap-0.5 flex-shrink-0">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className={`w-3.5 h-3.5 sm:w-4 sm:h-4 ${
                        i < Math.floor(story.rating)
                          ? "text-amber-400 fill-amber-400"
                          : "text-gray-300 fill-gray-300"
                      }`}
                    />
                  ))}
                  <span className="text-xs font-semibold text-gray-600 ml-0.5">
                    {story.rating}
                  </span>
                </div>
              </div>
              <p className="text-xs sm:text-sm font-medium text-blue-700 mb-2 line-clamp-1">
                {story.achievement}
              </p>
              <div className="flex items-start gap-2 text-gray-600">
                <Quote className="w-4 h-4 text-blue-400 flex-shrink-0 mt-0.5" />
                <p className="text-xs sm:text-sm leading-snug line-clamp-3 group-hover:line-clamp-none transition-[line-clamp]">
                  &ldquo;{story.quote}&rdquo;
                </p>
              </div>
            </div>
          </div>
        </div>
      </article>
    </div>
  );
};

const SuccessStories = () => {
  const [loadedVideos, setLoadedVideos] = useState(new Set([0, 1]));
  const [hoveredIndex, setHoveredIndex] = useState(null);
  const [globalMuted, setGlobalMuted] = useState(true);
  const [showSuccessForm, setShowSuccessForm] = useState(false);
  const videoRefs = useRef({});

  const handleCardHover = useCallback((index, isHovered) => {
    setHoveredIndex(isHovered ? index : null);
  }, []);

  // Play/pause MP4 videos based on hover (only one "focused" card can be unmuted)
  useEffect(() => {
    CAROUSEL_ITEMS.forEach((story, i) => {
      if (!isMP4(story.videoUrl)) return;
      const el = videoRefs.current[i];
      if (!el) return;
      const shouldPlay = hoveredIndex === i;
      el.muted = !shouldPlay || globalMuted;
      if (shouldPlay) el.play().catch(() => {});
      else el.pause();
    });
  }, [hoveredIndex, globalMuted]);

  return (
    <section className="relative py-14 sm:py-20 lg:py-24 overflow-hidden bg-gradient-to-br from-gray-50 via-blue-50 to-indigo-50">
      {/* Soft background blobs - match WhyChooseUs / home */}
      <div className="absolute -top-40 -right-40 w-80 h-80 bg-blue-200 rounded-full blur-3xl opacity-30 pointer-events-none" />
      <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-purple-200 rounded-full blur-3xl opacity-30 pointer-events-none" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-indigo-200 rounded-full blur-3xl opacity-20 pointer-events-none" />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-10 sm:mb-12">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/90 backdrop-blur-sm border border-blue-200 mb-4 shadow-sm">
            <Star className="w-4 h-4 text-amber-500 fill-amber-500" />
            <span className="text-blue-700 font-semibold text-sm">
              Real Success Stories
            </span>
          </div>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold text-gray-900 mb-3 tracking-tight">
            See How My Language Guru Students{" "}
            <span className="bg-gradient-to-r from-blue-600 via-purple-600 to-indigo-600 bg-clip-text text-transparent">
              Achieved Their Dreams
            </span>
          </h2>
          <p className="text-gray-600 text-base sm:text-lg max-w-2xl mx-auto">
            Video testimonials from My Language Guru learners who transformed their lives
          </p>
        </div>

        {/* Continuous carousel track */}
        <div className="relative -mx-4 sm:-mx-6 lg:-mx-8">
          <div className="flex overflow-hidden [mask-image:linear-gradient(to_right,transparent,rgba(0,0,0,0.03)_5%,black_15%,black_85%,rgba(0,0,0,0.03)_95%,transparent)]">
            <div className="flex animate-success-stories-scroll w-max">
              {CAROUSEL_ITEMS.map((story, index) => (
                <VideoCard
                  key={`${story.id}-${index}`}
                  story={story}
                  index={index}
                  isHovered={hoveredIndex === index}
                  onHover={(isHovered) => handleCardHover(index, isHovered)}
                  onUnmute={() => setGlobalMuted((m) => !m)}
                  muted={globalMuted}
                  videoRef={videoRefs}
                  loadedVideos={loadedVideos}
                  setLoadedVideos={setLoadedVideos}
                />
              ))}
            </div>
          </div>
        </div>

        {/* CTA */}
        <div className="text-center mt-10 sm:mt-12">
          <button
            type="button"
            onClick={() => setShowSuccessForm(true)}
            className="inline-flex items-center gap-2 px-6 sm:px-8 py-3 sm:py-4 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-bold text-sm sm:text-base rounded-xl shadow-lg hover:shadow-xl transition-all"
          >
            Start Your Success Story
            <span className="inline-block">→</span>
          </button>
        </div>
      </div>

      <Dialog open={showSuccessForm} onOpenChange={setShowSuccessForm}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <FreeTrialForm
            onClose={() => setShowSuccessForm(false)}
            popupFormType="success_story"
          />
        </DialogContent>
      </Dialog>
    </section>
  );
};

export default SuccessStories;
