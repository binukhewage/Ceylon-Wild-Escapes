// Initial gallery content. Copied into the database the first time the site starts;
// after that, the gallery is managed from /admin/gallery.
export const seedGalleryItems = [
  // Leopards
  { id: 2, src: "/images/l1.jpg", category: "Leopard", title: "Shadow Stalker", type: "color" },
  { id: 3, src: "/images/l4.jpg", category: "Leopard", title: "Shadow Stalker", type: "color" },
  { id: 15, src: "/images/l10.jpg", category: "Leopard", title: "Shadow Stalker", type: "color" },
  { id: 17, src: "/images/wilpattucb.jpg", category: "Leopard", title: "Shadow Stalker", type: "color" },
  { id: 19, src: "/images/pullip2.jpg", category: "Leopard", title: "Shadow Stalker", type: "color" },
  { id: 20, src: "/images/l7.jpg", category: "Leopard", title: "Shadow Stalker", type: "color" },
  { id: 21, src: "/images/l8.jpg", category: "Leopard", title: "Shadow Stalker", type: "color" },
  { id: 22, src: "/images/l9.jpg", category: "Leopard", title: "Shadow Stalker", type: "color" },

  // Elephants
  { id: 16, src: "/images/e1.jpg", category: "Elephant", title: "Gentle Giant", type: "color"},
  { id: 23, src: "/images/e2.jpg", category: "Elephant", title: "Gentle Giant", type: "color"},
  { id: 24, src: "/images/e3.jpg", category: "Elephant", title: "Gentle Giant", type: "color"},
  { id: 25, src: "/images/e4.jpg", category: "Elephant", title: "Gentle Giant", type: "color"},
  { id: 26, src: "/images/e6.jpg", category: "Elephant", title: "Gentle Giant", type: "color"},
  { id: 27, src: "/images/e7.jpg", category: "Elephant", title: "Gentle Giant", type: "color"},
  { id: 28, src: "/images/e8.jpg", category: "Elephant", title: "Gentle Giant", type: "color"},
  { id: 29, src: "/images/e10.jpg", category: "Elephant", title: "Gentle Giant", type: "color"},
  
  // Birds
  { id: 4, src: "/images/bird.jpg", category: "Birds", title: "Vibrant Plumage", type: "color" },
  { id: 44, src: "/images/a1.jpg", category: "Birds", title: "Vibrant Plumage", type: "color" },
  { id: 45, src: "/images/a2.jpg", category: "Birds", title: "Vibrant Plumage", type: "color" },
  { id: 46, src: "/images/a7.jpg", category: "Birds", title: "Vibrant Plumage", type: "color" },
  { id: 47, src: "/images/a4.jpg", category: "Birds", title: "Vibrant Plumage", type: "color" },
  { id: 48, src: "/images/a5.jpg", category: "Birds", title: "Vibrant Plumage", type: "color" },
  { id: 49, src: "/images/a10.jpg", category: "Birds", title: "Vibrant Plumage", type: "color" },
  { id: 50, src: "/images/a8.jpg", category: "Birds", title: "Vibrant Plumage", type: "color" },

  // Reptiles 
  { id: 5, src: "/images/r3.jpg", category: "Reptiles", title: "GreenHunter", type: "color" },
  { id: 37, src: "/images/r2.jpg", category: "Reptiles", title: "GreenHunter", type: "color" },
  { id: 38, src: "/images/r1.jpg", category: "Reptiles", title: "GreenHunter", type: "color" },
  { id: 39, src: "/images/r4.jpg", category: "Reptiles", title: "GreenHunter", type: "color" },
  { id: 40, src: "/images/r7.jpg", category: "Reptiles", title: "GreenHunter", type: "color" },
  { id: 41, src: "/images/r6.jpg", category: "Reptiles", title: "GreenHunter", type: "color" },
  { id: 42, src: "/images/r11.jpg", category: "Reptiles", title: "GreenHunter", type: "color" },
  { id: 43, src: "/images/r9.jpg", category: "Reptiles", title: "GreenHunter", type: "color" },

  //Bears
  { id: 6, src: "/images/b1.JPEG", category: "Sloth Bear", title: "Nocturnal Foranger", type: "color" },
  { id: 7, src: "/images/b2.JPEG", category: "Sloth Bear", title: "Nocturnal Fo", type: "color" },
  { id: 8, src: "/images/b3.JPEG", category: "Sloth Bear", title: "Nocturnal For", type: "color" },

  // Deer
  { id: 9, src: "/images/d5.jpg", category: "Deer", title: "Graceful Leap", type: "color" },
  { id: 30, src: "/images/d8.jpg", category: "Deer", title: "Graceful Leap", type: "color" },
  { id: 31, src: "/images/d1.jpg", category: "Deer", title: "Graceful Leap", type: "color" },
  { id: 32, src: "/images/d4.jpg", category: "Deer", title: "Graceful Leap", type: "color" },
  { id: 33, src: "/images/d6.jpg", category: "Deer", title: "Graceful Leap", type: "color" },
  { id: 34, src: "/images/d11.jpg", category: "Deer", title: "Graceful Leap", type: "color" },
  { id: 35, src: "/images/d9.jpg", category: "Deer", title: "Graceful Leap", type: "color" },
  { id: 36, src: "/images/d10.jpg", category: "Deer", title: "Graceful Leap", type: "color" },

  // Other Animals
  { id: 51, src: "/images/rusty1.jpg", category: "other", title: "Curious Primate", type: "color" },
  { id: 11, src: "/images/m1.jpg", category: "other", title: "Curious Primate", type: "color" },
  { id: 12, src: "/images/m3.jpg", category: "other", title: "Curious Primate", type: "color" },
  { id: 13, src: "/images/m2.jpg", category: "other", title: "Curious Primate", type: "color" },
  { id: 14, src: "/images/m4.jpg", category: "other", title: "Curious Primate", type: "color" },
  
];

// --- Categories for Filter ---
export const seedGalleryCategories = [
  { id: "all", label: "All Archives" },
  { id: "Leopard", label: "Leopards" },
  { id: "Elephant", label: "Elephants" },
  { id: "Sloth Bear", label: "Bears" },
  { id: "Deer", label: "Deer" },
  { id: "Birds", label: "Avians" },
  { id: "Reptiles", label: "Reptiles" },
  { id: "bnw", label: "Monochrome" }, 
  { id: "other", label: "other animals" },
];
