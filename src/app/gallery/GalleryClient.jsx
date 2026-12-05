"use client";
import React, { useState, useMemo, useEffect } from "react";
import { FaTimes, FaExpand } from "react-icons/fa";
import { motion, AnimatePresence } from "framer-motion";
import { Bebas_Neue, Lora, Montserrat, Kolker_Brush } from "next/font/google";
import Image from "next/image";

// --- Font Setup ---
const bebas = Bebas_Neue({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-bebas",
});
const kolker = Kolker_Brush({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-kolker",
});
const lora = Lora({ subsets: ["latin"], variable: "--font-lora" });
const montserrat = Montserrat({
  subsets: ["latin"],
  variable: "--font-montserrat",
});

/**
 * SMART SHUFFLE ALGORITHM
 */
const smartShuffle = (items) => {
  const pool = [...items];
  const result = [];
  let lastCategory = null;

  while (pool.length > 0) {
    let validCandidates = pool.filter(item => item.category !== lastCategory);
    if (validCandidates.length === 0) {
      validCandidates = pool;
    }
    const randomIndex = Math.floor(Math.random() * validCandidates.length);
    const selectedItem = validCandidates[randomIndex];
    result.push(selectedItem);
    lastCategory = selectedItem.category;
    const poolIndex = pool.findIndex(i => i.id === selectedItem.id);
    pool.splice(poolIndex, 1);
  }

  return result;
};

const GalleryPage = ({ galleryItems = [], dbCategories = [] }) => {
  const categories = [
    { id: "all", label: "All Archives" },
    ...dbCategories.map((c) => ({ id: c.slug, label: c.label })),
    { id: "bnw", label: "Monochrome" },
  ];
  const [activeCategory, setActiveCategory] = useState("all");
  const [selectedImage, setSelectedImage] = useState(null);
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  // --- Filtering Logic ---
  const filteredImages = useMemo(() => {
    if (!isMounted) return galleryItems; 

    if (activeCategory === "all") {
      return smartShuffle(galleryItems);
    }
    if (activeCategory === "bnw") {
      return galleryItems.filter(item => item.type === "bnw");
    }
    return galleryItems.filter(item => item.category === activeCategory);
  }, [activeCategory, isMounted, galleryItems]);

  // Helper to determine layout mode
  const isMasonry = activeCategory === "all";

  return (
    <div className={`${bebas.variable} ${lora.variable} ${montserrat.variable} ${kolker.variable} min-h-screen bg-black text-white selection:bg-[#4a7c59] selection:text-white`}>
      
      <style jsx global>{`
        ::-webkit-scrollbar { width: 6px; }
        ::-webkit-scrollbar-track { background: #000; }
        ::-webkit-scrollbar-thumb { background: #4a7c59; border-radius: 3px; }
        .scrollbar-hide::-webkit-scrollbar { display: none; }
        .scrollbar-hide { -ms-overflow-style: none; scrollbar-width: none; }
      `}</style>

      {/* =========================================
          1. CINEMATIC HERO
         ========================================= */}
      <div className="relative h-[60vh] w-full overflow-hidden">
        <div className="absolute inset-0">
          <Image
            src="/images/gallerybanner.jpg" 
            alt="Gallery Hero"
            fill
            className="object-cover opacity-60"
            priority
          />
          <div className="absolute inset-0 bg-gradient-to-b from-black/20 via-black/60 to-black"></div>
        </div>
        <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-[#4a7c59] rounded-full mix-blend-screen filter blur-[200px] opacity-20 pointer-events-none translate-x-1/2 -translate-y-1/2"></div>
        <div className="relative z-10 flex flex-col items-center justify-center h-full text-center px-4 pb-20">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <h1 
            style={{ fontFamily: "var(--font-bebas)" }}
            className="font-kolker text-5xl md:text-7xl leading-[0.75] text-white mb-6 tracking-tight drop-shadow-2xl">
              WILD LIFE <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#4a7c59] to-[#8fbc9d]">ARCHIVES</span>
            </h1>
            <p 
            style={{ fontFamily: "var(--font-montserrat)" }}
            className="text-gray-300 text-sm md:text-lg max-w-2xl mx-auto leading-relaxed drop-shadow-md">
              A curated collection of moments from Sri Lanka's untamed wilderness.
            </p>
          </motion.div>
        </div>
      </div>

      {/* =========================================
          2. FILTER & GALLERY GRID
         ========================================= */}
      <div className="relative z-10 px-4 sm:px-6 lg:px-8 pb-32 -mt-24">
        <div className="absolute top-0 left-0 w-[800px] h-[800px] bg-[#4a7c59] rounded-full mix-blend-screen filter blur-[200px] opacity-10 pointer-events-none -translate-x-1/2"></div>

        <div className="max-w-7xl mx-auto">
          
          {/* --- FIX: STABLE FILTER BAR FOR MOBILE --- */}
          {/* 1. We use a plain <div> for the sticky behavior to avoid conflicts with Framer Motion transforms.
             2. Added bg-black/90 + backdrop-blur for mobile so images don't bleed through the text when scrolling.
          */}
          <div className="sticky top-[60px] z-40 mb-8 md:static md:mb-16 -mx-4 px-4 py-3 bg-black/90 backdrop-blur-md md:bg-transparent md:backdrop-blur-none md:p-0 transition-all">
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
            >
               <div className={`
                  flex overflow-x-auto items-center gap-3 pb-2 
                  md:mx-auto md:p-1.5 md:flex-wrap md:justify-center md:gap-2 md:w-max 
                  md:backdrop-blur-xl md:border md:border-white/10 md:rounded-full md:shadow-2xl
                  scrollbar-hide snap-x touch-pan-x
               `}>
                  {categories.map((cat) => (
                    <button
                      key={cat.id}
                      onClick={() => setActiveCategory(cat.id)}
                      className={`
                        relative px-5 py-2 md:px-6 md:py-2.5 rounded-full text-[10px] md:text-[11px] 
                        uppercase tracking-[0.2em] font-montserrat whitespace-nowrap transition-all duration-300 
                        flex-shrink-0 snap-start border group
                        ${
                        activeCategory === cat.id
                          ? "bg-[#4a7c59] text-white border-[#4a7c59] shadow-[0_0_20px_rgba(74,124,89,0.4)]"
                          : "bg-white/5 md:bg-transparent border-white/10 md:border-transparent text-gray-400 hover:text-white hover:bg-white/10"
                      }`}
                    >
                      <span className="relative z-10">{cat.label}</span>
                      {activeCategory === cat.id && (
                         <motion.div layoutId="activePill" className="hidden md:block absolute inset-0 bg-[#4a7c59] rounded-full -z-0" />
                      )}
                    </button>
                  ))}
               </div>
            </motion.div>
          </div>

          {/* --- DYNAMIC LAYOUT: MASONRY FOR 'ALL', GRID FOR OTHERS --- */}
          <div className={
            isMasonry 
              ? "columns-1 sm:columns-2 lg:columns-3 gap-6 space-y-6" 
              : "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4"
          }>
            <AnimatePresence mode="popLayout">
              {filteredImages.map((image) => (
                <motion.div
                  layout
                  key={image.id}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ duration: 0.4 }}
                  className={`
                    group relative overflow-hidden cursor-pointer border border-white/10 bg-[#111] 
                    hover:border-[#4a7c59]/50 shadow-lg hover:shadow-[#4a7c59]/20 rounded-none
                    ${isMasonry ? 'break-inside-avoid mb-6' : 'aspect-[4/5] h-full'} 
                  `}
                  onClick={() => setSelectedImage(image)}
                >
                  {/* CONDITIONAL IMAGE RENDERING */}
                  {isMasonry ? (
                    <Image
                      src={image.src}
                      alt={image.title}
                      width={0}
                      height={0}
                      sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                      className={`w-full h-auto object-cover transition-transform duration-700 group-hover:scale-105 ${image.type === 'bnw' ? 'grayscale' : ''}`}
                    />
                  ) : (
                    <Image
                      src={image.src}
                      alt={image.title}
                      fill
                      sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                      className={`object-cover transition-transform duration-700 group-hover:scale-105 ${image.type === 'bnw' ? 'grayscale' : ''}`}
                    />
                  )}
                  
                  <div className="absolute top-4 right-4 w-8 h-8 rounded-full bg-black/50 backdrop-blur-md flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300 border border-white/10 group-hover:border-[#4a7c59]">
                     <FaExpand className="text-white text-[10px]" />
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>

          {filteredImages.length === 0 && (
            <div className="text-center py-20">
               <p className="font-lora text-gray-500 italic">No images found in this collection.</p>
            </div>
          )}
        </div>
      </div>

      {/* =========================================
          3. LIGHTBOX MODAL
         ========================================= */}
      <AnimatePresence>
        {selectedImage && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] bg-black/95 backdrop-blur-xl flex items-center justify-center p-4"
            onClick={() => setSelectedImage(null)}
          >
            <button className="absolute top-6 right-6 text-white/50 hover:text-white transition-colors z-50">
              <FaTimes size={24} />
            </button>

            <motion.div 
               initial={{ scale: 0.9, opacity: 0 }}
               animate={{ scale: 1, opacity: 1 }}
               exit={{ scale: 0.9, opacity: 0 }}
               className="relative max-w-7xl w-full h-[85vh] flex items-center justify-center"
               onClick={(e) => e.stopPropagation()}
            >
               <Image
                 src={selectedImage.src}
                 alt={selectedImage.title}
                 fill
                 className={`object-contain ${selectedImage.type === 'bnw' ? 'grayscale' : ''}`}
                 quality={100}
               />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default GalleryPage;