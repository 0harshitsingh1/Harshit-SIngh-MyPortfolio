"use client";

import { motion, Variants } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { ArrowDown, Volume2, VolumeX } from "lucide-react";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { jumpToSection } from "@/lib/scroll";
import AboutSection from "@/components/AboutSection";
import WorkSection from "@/components/WorkSection";
import SkillsSection from "@/components/SkillsSection";
import ProjectsSection from "@/components/ProjectsSection";
import CertificationsSection from "@/components/CertificationsSection";
import JourneySection from "@/components/JourneySection";
import ContactSection from "@/components/ContactSection";

const roles = ["Tech Enthusiast", "Developer", "Designer", "Coder", "Problem solver"];

function subscribeReducedMotion(callback: () => void) {
  const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  mediaQuery.addEventListener("change", callback);
  return () => mediaQuery.removeEventListener("change", callback);
}

function getReducedMotionSnapshot() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function getReducedMotionServerSnapshot() {
  return true;
}

export default function Home() {
  const prefersReducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotionSnapshot,
    getReducedMotionServerSnapshot
  );
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isMuted, setIsMuted] = useState(true);
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  
  // Typewriter states
  const [currentRoleIndex, setCurrentRoleIndex] = useState(0);
  const [text, setText] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);

  const handleScrollToContact = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (jumpToSection("contact")) {
      e.preventDefault();
    }
  };

  // Mouse move effect for background blobs
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      setMousePosition({
        x: (e.clientX / window.innerWidth) * 2 - 1,
        y: (e.clientY / window.innerHeight) * 2 - 1,
      });
    };

    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, []);

  // Typewriter effect
  useEffect(() => {
    const currentFullRole = roles[currentRoleIndex];
    let timeoutId: NodeJS.Timeout;

    if (isDeleting) {
      if (text === "") {
        timeoutId = setTimeout(() => {
          setIsDeleting(false);
          setCurrentRoleIndex((prev) => (prev + 1) % roles.length);
        }, 50); // Small delay to avoid synchronous state update in effect
      } else {
        timeoutId = setTimeout(() => {
          setText(currentFullRole.substring(0, text.length - 1));
        }, 50); // Delete speed
      }
    } else {
      if (text === currentFullRole) {
        timeoutId = setTimeout(() => setIsDeleting(true), 2000); // Pause before deleting
      } else {
        timeoutId = setTimeout(() => {
          setText(currentFullRole.substring(0, text.length + 1));
        }, 100); // Type speed
      }
    }

    return () => clearTimeout(timeoutId);
  }, [text, isDeleting, currentRoleIndex]);

  const containerVariants: Variants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.2,
      },
    },
  };

  const itemVariants: Variants = {
    hidden: { opacity: 0, x: -30 },
    visible: { opacity: 1, x: 0, transition: { duration: 0.8, ease: "easeOut" } },
  };

  const typeWriterVariants: Variants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 0.04,
      transition: { duration: 2, ease: "easeIn" }
    }
  };

  return (
    <main className="flex flex-col">
      <section id="home" className="relative flex min-h-[calc(100vh-64px)] flex-col items-center justify-center overflow-hidden py-16">
      {/* Background Motifs & Blobs */}
      <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none flex items-center justify-center">
        {/* Subtle Typing Effect Motif - Scaled down slightly and re-centered */}
        <motion.div 
          variants={typeWriterVariants}
          initial="hidden"
          animate="visible"
          className="absolute left-[-2%] sm:left-[5%] md:left-[8%] top-[25%] text-[5rem] sm:text-[9rem] md:text-[11rem] font-mono font-bold leading-none select-none text-white overflow-hidden whitespace-nowrap"
        >
          <motion.span
            initial={{ width: 0 }}
            animate={{ width: "100%" }}
            transition={{ duration: 5, repeat: Infinity, repeatType: "reverse", ease: "linear" }}
            className="block overflow-hidden border-r-4 border-white/20"
          >
            Hello World!
          </motion.span>
        </motion.div>

        {/* Reactive Gradient Blobs */}
        <motion.div
          animate={{
            x: mousePosition.x * 30,
            y: mousePosition.y * 30,
          }}
          transition={{ type: "spring", damping: 15, stiffness: 50 }}
          className="absolute w-full h-full"
        >
          <motion.div
            animate={{
              scale: [1, 1.2, 1],
              opacity: [0.3, 0.5, 0.3],
            }}
            transition={{ duration: 15, repeat: Infinity, ease: "easeInOut" }}
            className="absolute top-[10%] right-[20%] h-[600px] w-[600px] rounded-full bg-[#e35d5b]/20 blur-[120px]"
          />
          <motion.div
            animate={{
              scale: [1, 1.5, 1],
              opacity: [0.2, 0.4, 0.2],
            }}
            transition={{ duration: 20, repeat: Infinity, ease: "easeInOut" }}
            className="absolute bottom-[10%] right-[10%] h-[500px] w-[500px] rounded-full bg-[#f59e0b]/20 blur-[100px]"
          />
          <motion.div
            animate={{
              scale: [1, 1.3, 1],
              opacity: [0.3, 0.6, 0.3],
            }}
            transition={{ duration: 18, repeat: Infinity, ease: "easeInOut" }}
            className="absolute top-[40%] right-[30%] h-[700px] w-[700px] rounded-full bg-[#9333ea]/20 blur-[150px]"
          />
        </motion.div>
      </div>

      <div className="mx-auto w-full max-w-[1400px] px-6 sm:px-8 lg:px-12 relative z-10">
        <div className="flex flex-col lg:flex-row items-center justify-between gap-12 lg:gap-16 w-full">
          
          {/* Left Side: Content */}
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="w-full lg:w-5/12 flex flex-col items-start justify-center"
          >
            <motion.p
              variants={itemVariants}
              className="mb-4 text-xl sm:text-2xl text-[#e35d5b] font-semibold tracking-wide"
            >
              Hello, I&apos;m
            </motion.p>
            
            <motion.h1
              variants={itemVariants}
              className="mb-4 text-5xl sm:text-6xl md:text-7xl font-extrabold tracking-tight leading-[1.1]"
            >
              Harshit Singh
            </motion.h1>

            <motion.h2
              variants={itemVariants}
              className="mb-10 text-2xl sm:text-3xl md:text-4xl font-bold text-gray-300 tracking-tight flex flex-wrap gap-2 items-center min-h-[4rem] lg:min-h-[5rem]"
            >
              <span>And I&apos;m a</span>
              <span className="text-gradient inline-flex">
                {text}
                <span className="animate-pulse border-r-2 border-white/50 ml-1 h-[0.9em]" />
              </span>
            </motion.h2>

            <motion.div variants={itemVariants}>
              <a href="#contact" onClick={handleScrollToContact} className="inline-block">
                <motion.div
                  whileHover={{ scale: 1.05, boxShadow: "0 0 25px rgba(227, 93, 91, 0.6)" }}
                  whileTap={{ scale: 0.95 }}
                  transition={{ duration: 0.15, ease: "easeOut" }}
                  className="btn-primary text-lg px-8 py-4 inline-block transition-colors duration-150"
                >
                  Contact Me
                </motion.div>
              </a>
            </motion.div>
          </motion.div>

          {/* Right Side: Video */}
          <motion.div
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, delay: 0.4, ease: "easeOut" }}
            className="w-full lg:w-7/12 relative flex justify-end items-center mt-12 lg:mt-0"
          >
            {/* Ambient glow behind video */}
            <div className="absolute inset-0 bg-[#e35d5b] opacity-20 blur-[100px] rounded-full pointer-events-none" />
            
            {/* Video container */}
            <div className="relative w-full aspect-video rounded-3xl overflow-hidden shadow-[0_0_50px_rgba(227,93,91,0.15)] border border-white/10 bg-[#0a0a0f] hover:scale-[1.02] transition-transform duration-500">
              {!prefersReducedMotion ? (
                <>
                  <video
                    ref={videoRef}
                    src="/intro-video.mp4"
                    poster="/intro-video-poster.jpg"
                    autoPlay
                    muted={isMuted}
                    loop
                    playsInline
                    className="w-full h-full object-cover"
                  >
                    Your browser does not support the video tag.
                  </video>
                  <button
                    type="button"
                    onClick={() => {
                      const nextMuted = !isMuted;
                      setIsMuted(nextMuted);
                      const video = videoRef.current;
                      if (video) {
                        video.muted = nextMuted;
                        if (!nextMuted && video.paused) {
                          void video.play().catch(() => {});
                        }
                      }
                    }}
                    aria-label={isMuted ? "Unmute video" : "Mute video"}
                    aria-pressed={!isMuted}
                    className="absolute bottom-4 right-4 z-10 inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-black/60 text-white backdrop-blur-md hover:bg-black/80 hover:border-[#FF2E43] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF2E43] transition-colors cursor-pointer"
                  >
                    {isMuted ? (
                      <VolumeX className="h-5 w-5" aria-hidden="true" />
                    ) : (
                      <Volume2 className="h-5 w-5" aria-hidden="true" />
                    )}
                  </button>
                </>
              ) : (
                <Image
                  src="/intro-video-poster.jpg"
                  alt="Harshit Singh"
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 58vw"
                  className="object-cover"
                />
              )}
            </div>
          </motion.div>
          
        </div>
      </div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 2, duration: 1 }}
        className="absolute bottom-6 sm:bottom-10 left-1/2 -translate-x-1/2 z-10 flex flex-col items-center text-gray-500"
      >
        <span className="mb-2 text-xs sm:text-sm uppercase tracking-widest">Scroll</span>
        <motion.div
          animate={{ y: [0, 10, 0] }}
          transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
        >
          <ArrowDown className="h-4 w-4 sm:h-5 sm:w-5" />
        </motion.div>
      </motion.div>
      </section>

      {/* Additional Sections */}
      <AboutSection id="about" />
      <JourneySection id="journey" />
      <SkillsSection id="skills" />
      <ProjectsSection id="projects" />
      <WorkSection id="experience" />
      <CertificationsSection id="certifications" />
      <ContactSection id="contact" />
    </main>
  );
}
