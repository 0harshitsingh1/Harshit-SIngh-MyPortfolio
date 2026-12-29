"use client";

import { motion, Variants } from "framer-motion";
import { GitBranch, Code2, Briefcase } from "lucide-react";
import Link from "next/link";
import ParticleBackground from "./ParticleBackground";

const LinkedinIcon = ({ className }: { className?: string }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
  >
    <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
    <rect width="4" height="12" x="2" y="9" />
    <circle cx="4" cy="4" r="2" />
  </svg>
);

const workProfiles = [
  {
    name: "LinkedIn",
    icon: <LinkedinIcon className="w-16 h-16 mb-4 text-[#e35d5b] group-hover:text-[#0C0C0F] group-focus-visible:text-[#0C0C0F] motion-safe:transition-[transform,color] motion-safe:duration-[350ms] motion-safe:ease-out motion-safe:group-hover:scale-110 motion-safe:group-hover:-translate-y-2 motion-safe:group-focus-visible:scale-110 motion-safe:group-focus-visible:-translate-y-2" />,
    url: "https://www.linkedin.com/in/harshit-singh03/",
  },
  {
    name: "GitHub",
    icon: <GitBranch className="w-16 h-16 mb-4 text-[#e35d5b] group-hover:text-[#0C0C0F] group-focus-visible:text-[#0C0C0F] motion-safe:transition-[transform,color] motion-safe:duration-[350ms] motion-safe:ease-out motion-safe:group-hover:scale-110 motion-safe:group-hover:-translate-y-2 motion-safe:group-focus-visible:scale-110 motion-safe:group-focus-visible:-translate-y-2" />,
    url: "https://github.com/0harshitsingh1",
  },
  {
    name: "LeetCode",
    icon: <Code2 className="w-16 h-16 mb-4 text-[#e35d5b] group-hover:text-[#0C0C0F] group-focus-visible:text-[#0C0C0F] motion-safe:transition-[transform,color] motion-safe:duration-[350ms] motion-safe:ease-out motion-safe:group-hover:scale-110 motion-safe:group-hover:-translate-y-2 motion-safe:group-focus-visible:scale-110 motion-safe:group-focus-visible:-translate-y-2" />,
    url: "https://leetcode.com/u/0harshitsingh1/",
  },
  {
    name: "Naukri",
    icon: <Briefcase className="w-16 h-16 mb-4 text-[#e35d5b] group-hover:text-[#0C0C0F] group-focus-visible:text-[#0C0C0F] motion-safe:transition-[transform,color] motion-safe:duration-[350ms] motion-safe:ease-out motion-safe:group-hover:scale-110 motion-safe:group-hover:-translate-y-2 motion-safe:group-focus-visible:scale-110 motion-safe:group-focus-visible:-translate-y-2" />,
    url: "https://www.naukri.com/mnjuser/profile?id=&altresid",
  },
];

const containerVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.15,
    },
  },
};

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 40 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: "easeOut" } },
};

export default function WorkSection({ id }: { id?: string }) {
  return (
    <section id={id || "work"} className="min-h-[calc(100vh-64px)] flex flex-col items-center justify-center py-20 overflow-hidden relative">
      <ParticleBackground />
      
      {/* Background Motifs */}
      <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none flex items-center justify-center">
        <motion.div
          animate={{
            scale: [1, 1.2, 1],
            opacity: [0.3, 0.5, 0.3],
          }}
          transition={{ duration: 15, repeat: Infinity, ease: "easeInOut" }}
          className="absolute top-[20%] left-[20%] h-[500px] w-[500px] rounded-full bg-[#e35d5b]/10 blur-[120px]"
        />
        <motion.div
          animate={{
            scale: [1, 1.3, 1],
            opacity: [0.2, 0.4, 0.2],
          }}
          transition={{ duration: 18, repeat: Infinity, ease: "easeInOut" }}
          className="absolute bottom-[20%] right-[20%] h-[600px] w-[600px] rounded-full bg-[#f59e0b]/10 blur-[120px]"
        />
      </div>

      <div className="relative z-10 w-full max-w-6xl px-4 sm:px-6 lg:px-8 flex flex-col items-center">
        
        {/* Section Heading */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.8 }}
          className="flex flex-col items-center mb-16"
        >
          <h1 className="text-4xl sm:text-5xl font-bold mb-4 tracking-tight">
            My Work
          </h1>
          <div className="w-24 h-1.5 bg-[#e35d5b] rounded-full" />
        </motion.div>

        {/* Profiles Grid */}
        <motion.div 
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-50px" }}
          className="w-full grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6"
        >
          {workProfiles.map((profile) => (
            <motion.div key={profile.name} variants={itemVariants}>
              <Link href={profile.url} target="_blank" rel="noopener noreferrer" className="block outline-none group h-full rounded-2xl">
                <div className="glass-card flex flex-col items-center justify-center py-12 px-6 h-full motion-safe:transition-all motion-safe:duration-300 motion-safe:ease-out motion-safe:group-hover:-translate-y-[6px] motion-safe:group-focus-visible:-translate-y-[6px] group-hover:border-[#FF2E43] group-focus-visible:border-[#FF2E43] group-hover:shadow-[0_0_30px_rgba(255,46,67,0.3)] group-focus-visible:shadow-[0_0_30px_rgba(255,46,67,0.3)] group-hover:bg-white/10 group-focus-visible:bg-white/10 relative overflow-hidden">
                  
                  {/* Bottom-to-top #FF2E43 fill overlay */}
                  <div className="absolute inset-0 bg-[#FF2E43] origin-bottom scale-y-0 group-hover:scale-y-100 group-focus-visible:scale-y-100 motion-safe:transition-transform motion-safe:duration-[350ms] motion-safe:ease-out pointer-events-none" />
                  
                  <div className="relative z-10 flex flex-col items-center text-center">
                    {profile.icon}
                    <h2 className="text-2xl font-bold text-white mb-2 group-hover:text-[#0C0C0F] group-focus-visible:text-[#0C0C0F] motion-safe:transition-colors motion-safe:duration-[350ms] motion-safe:ease-out">{profile.name}</h2>

                  </div>
                </div>
              </Link>
            </motion.div>
          ))}
        </motion.div>

      </div>
    </section>
  );
}
