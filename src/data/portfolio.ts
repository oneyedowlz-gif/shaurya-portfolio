export const PROFILE = {
  brand: 'Oneyedowl',
  name: 'Shaurya Rawat',
  role: 'Graphic Designer, Video Editor & 3D Artist',
  location: 'Delhi, India',
  email: 'shauryarawat619@gmail.com',
  phone: '+91 8882511406',
  phoneHref: 'tel:+918882511406',
  heroTypewriter:
    'Welcome to my portfolio — where graphic design, video editing, and 3D craft come together. What are we creating?',
  aboutSummary:
    "I'm a Graphic Designer, Video Editor & 3D Artist with over 2 years of experience helping brands and businesses tell their stories through crisp visuals. From brand identities and social creatives to high-retention reels, AI videos, and realistic 3D product renders, I focus on detail-driven work that stands out and delivers on time.",
  profileNote:
    'Versatile and quick learner focused on turning complex ideas — from fintech campaigns to luxury ethnic fashion and 3D product visuals — into clear, memorable visual storytelling.',
} as const;

export interface GraphicItem {
  id: string;
  title: string;
  category: 'Logos' | 'Social Posts' | 'Brand Carousels';
  subtitle: string;
  image: string;
  aspect: 'square' | 'portrait';
}

const wixImg = (file: string) => `https://static.wixstatic.com/media/${file}`;

export const GRAPHIC_ITEMS: GraphicItem[] = [
  // 8 Logo Samples (starts with Ophelia interactive brand bento)
  {
    id: 'logo-ophelia',
    title: 'Ophelia',
    category: 'Logos',
    subtitle: 'Luxury Jewelry Brand Identity',
    image: '/logos-gallery/ophelia.jpg',
    aspect: 'square',
  },
  {
    id: 'logo-breakfast-club',
    title: 'The Breakfast Club',
    category: 'Logos',
    subtitle: 'Brand Mark & Identity',
    image: '/logos-gallery/breakfast-club.jpg',
    aspect: 'square',
  },
  {
    id: 'logo-paint-pour',
    title: 'Paint & Pour',
    category: 'Logos',
    subtitle: 'Creative Studio Logo',
    image: '/logos-gallery/paint-pour.jpg',
    aspect: 'square',
  },
  {
    id: 'logo-plant-shack',
    title: 'The Plant Shala',
    category: 'Logos',
    subtitle: 'Botanical Brand Identity',
    image: '/logos-gallery/plant-shala.jpg',
    aspect: 'square',
  },
  {
    id: 'logo-kid-venture',
    title: 'Kid Venture',
    category: 'Logos',
    subtitle: 'Playful Brand Emblem',
    image: '/logos-gallery/kid-venture.jpg',
    aspect: 'square',
  },
  {
    id: 'logo-bomber-head',
    title: 'Bomber Head',
    category: 'Logos',
    subtitle: 'Streetwear Mascot Mark',
    image: '/logos-gallery/bomber-head.jpg',
    aspect: 'square',
  },
  {
    id: 'logo-malibu-suites',
    title: 'The Malibu Suites',
    category: 'Logos',
    subtitle: 'Hospitality Monogram',
    image: '/logos-gallery/malibu-suites.jpg',
    aspect: 'square',
  },
  {
    id: 'logo-hind-hum',
    title: 'Hindu Humsafar',
    category: 'Logos',
    subtitle: 'Cultural Brand Identity',
    image: '/logos-gallery/hindu-humsafar.jpg',
    aspect: 'square',
  },

  // 11 Instagram & Social Creatives
  {
    id: 'post-chanderi-silk',
    title: 'Chanderi Pure Pattu Silk',
    category: 'Social Posts',
    subtitle: 'Ethnic Fashion Creative',
    image: wixImg('0b43b5_da77e4c3de0d45d0aae9145d505a595b~mv2.jpg'),
    aspect: 'portrait',
  },
  {
    id: 'post-efabnation-offer',
    title: 'Efabnation — Up to 25% Off',
    category: 'Social Posts',
    subtitle: 'Promotional Social Post',
    image: wixImg('0b43b5_f4888861cc8e49198b57717a09e571cc~mv2.jpg'),
    aspect: 'portrait',
  },
  {
    id: 'post-baby-saffron',
    title: 'Baby Saffron',
    category: 'Social Posts',
    subtitle: 'Saffron Straight from the Source',
    image: wixImg('0b43b5_fffe096b601d4082becaa8fd92ac0ac4~mv2.jpg'),
    aspect: 'portrait',
  },
  {
    id: 'post-eid-bazaar',
    title: 'Eid Bazaar by Mishuuu',
    category: 'Social Posts',
    subtitle: 'Festive Campaign Creative',
    image: wixImg('0b43b5_e1643e11da4947828bc76671b19dcef4~mv2.jpg'),
    aspect: 'portrait',
  },
  {
    id: 'post-freed-debt',
    title: 'Freed — Debt Relief Campaign',
    category: 'Social Posts',
    subtitle: 'Fintech Social Visual',
    image: wixImg('0b43b5_7891e2657ef74cb4b5ff29af22fff02a~mv2.jpg'),
    aspect: 'portrait',
  },
  {
    id: 'post-editorial-06',
    title: 'Bridal Couture Feature',
    category: 'Social Posts',
    subtitle: 'Instagram Square Post',
    image:
      'https://static.wixstatic.com/media/0b43b5_91ea7b17942d475f92f6097fbb3f8ff7~mv2.jpg/v1/fill/w_261,h_261,al_c,q_80,usm_0.66_1.00_0.01,enc_avif,quality_auto/0b43b5_91ea7b17942d475f92f6097fbb3f8ff7~mv2.jpg',
    aspect: 'square',
  },
  {
    id: 'post-editorial-07',
    title: 'Festive Apparel Spotlight',
    category: 'Social Posts',
    subtitle: 'Social Campaign Visual',
    image: wixImg('0b43b5_8e130c960a2448a0acee002cab3e7a42~mv2.jpeg'),
    aspect: 'portrait',
  },
  {
    id: 'post-editorial-08',
    title: 'Product Highlight Layout',
    category: 'Social Posts',
    subtitle: 'Instagram Feed Creative',
    image: wixImg('0b43b5_717c217e75ed4663bf7de9bb06335187~mv2.png'),
    aspect: 'portrait',
  },
  {
    id: 'post-editorial-09',
    title: 'Seasonal Collection Drop',
    category: 'Social Posts',
    subtitle: 'Social Media Visual',
    image: wixImg('0b43b5_64992aa4245f46f398c74fdbaa71ce41~mv2.jpg'),
    aspect: 'portrait',
  },
  {
    id: 'post-editorial-10',
    title: 'Heritage Weaves Campaign',
    category: 'Social Posts',
    subtitle: 'Fashion Social Post',
    image: wixImg('0b43b5_d08449cad4c140feb47688d3fa6a2752~mv2.jpeg'),
    aspect: 'portrait',
  },
  {
    id: 'post-editorial-11',
    title: 'Brand Story Creative',
    category: 'Social Posts',
    subtitle: 'Instagram Post Design',
    image: wixImg('0b43b5_18682433597a43f2923ac64f81ce9400~mv2.jpg'),
    aspect: 'portrait',
  },

  // Brand Carousels (Ophelia Jewelry + The Breakfast Club)
  {
    id: 'carousel-ophelia-1',
    title: 'Ophelia Jewelry — Panel 01',
    category: 'Brand Carousels',
    subtitle: 'Identity & Packaging Carousel',
    image: wixImg('0b43b5_7e1ef54998824c9bb23dcc17a9e60c92~mv2.jpg'),
    aspect: 'square',
  },
  {
    id: 'carousel-ophelia-2',
    title: 'Ophelia Jewelry — Panel 02',
    category: 'Brand Carousels',
    subtitle: 'Brand Mockup System',
    image: wixImg('0b43b5_ee29e46c98c04f8cbb0983df70312960~mv2.jpg'),
    aspect: 'square',
  },
  {
    id: 'carousel-ophelia-3',
    title: 'Ophelia Jewelry — Panel 03',
    category: 'Brand Carousels',
    subtitle: 'Collateral Presentation',
    image: wixImg('0b43b5_487bd338d11a47d596abcc50d52f9c87~mv2.jpg'),
    aspect: 'square',
  },
  {
    id: 'carousel-ophelia-4',
    title: 'Ophelia Jewelry — Panel 04',
    category: 'Brand Carousels',
    subtitle: 'Packaging & Signage',
    image: wixImg('0b43b5_219b043779de4c4ea77ab6526c56f295~mv2.jpg'),
    aspect: 'square',
  },
  {
    id: 'carousel-tbc-1',
    title: 'The Breakfast Club — Menu 01',
    category: 'Brand Carousels',
    subtitle: 'Food Truck & Packaging',
    image: wixImg('0b43b5_9acf5291345e41bcb54db7bae1b0100e~mv2.jpg'),
    aspect: 'square',
  },
  {
    id: 'carousel-tbc-2',
    title: 'The Breakfast Club — Panel 02',
    category: 'Brand Carousels',
    subtitle: 'Brand Packaging System',
    image: wixImg('0b43b5_80dd336d36ae42ce8f2aa6cb15516b36~mv2.jpg'),
    aspect: 'square',
  },
  {
    id: 'carousel-tbc-3',
    title: 'The Breakfast Club — Panel 03',
    category: 'Brand Carousels',
    subtitle: 'Menu & Print Collateral',
    image: wixImg('0b43b5_85756a622273442a8c58fbedea94c2c1~mv2.jpg'),
    aspect: 'square',
  },
  {
    id: 'carousel-tbc-4',
    title: 'The Breakfast Club — Panel 04',
    category: 'Brand Carousels',
    subtitle: 'Food Truck Branding',
    image: wixImg('0b43b5_fd52af080d2940d19dc2de85695e1b47~mv2.jpg'),
    aspect: 'square',
  },
];

export interface VideoItem {
  id: string;
  title: string;
  category: 'Reels & Ads' | 'Motion Graphics' | 'AI Videos';
  subtitle: string;
  src: string;
}

export const VIDEO_ITEMS: VideoItem[] = [
  // Reels & Ads
  {
    id: 'vid-efabnation',
    title: 'Efabnation Campaign Reel',
    category: 'Reels & Ads',
    subtitle: 'Fast-paced fashion social edit',
    src: 'https://video.wixstatic.com/video/0b43b5_50908737ffeb433aa806552779340d8c/480p/mp4/file.mp4',
  },
  {
    id: 'vid-paint-pour',
    title: 'Paint & Pour Brand Film',
    category: 'Reels & Ads',
    subtitle: 'Promotional reel & pacing cut',
    src: 'https://video.wixstatic.com/video/0b43b5_9a7d20b7afeb4cac9320d51329f1cab6/360p/mp4/file.mp4',
  },
  {
    id: 'vid-news',
    title: 'Editorial News Motion Cut',
    category: 'Reels & Ads',
    subtitle: 'Broadcast-style social explainer',
    src: 'https://video.wixstatic.com/video/0b43b5_070b6ce7ada249e3a368fde9d107b16d/360p/mp4/file.mp4',
  },
  {
    id: 'vid-commercial-1',
    title: 'Social Ad Cut 01',
    category: 'Reels & Ads',
    subtitle: 'Short-form campaign edit',
    src: 'https://video.wixstatic.com/video/0b43b5_b3237b594b1948858487685f31596cd3/480p/mp4/file.mp4',
  },
  {
    id: 'vid-commercial-2',
    title: 'Social Ad Cut 02',
    category: 'Reels & Ads',
    subtitle: 'Brand storytelling reel',
    src: 'https://video.wixstatic.com/video/0b43b5_51f22976e7f2409aa6d1c9f96536bc5f/480p/mp4/file.mp4',
  },
  {
    id: 'vid-reel-1',
    title: 'Showcase Reel Edit',
    category: 'Reels & Ads',
    subtitle: 'Rhythm & transition montage',
    src: 'https://video.wixstatic.com/video/0b43b5_1154551549234f7091bc6f9d19e090a7/480p/mp4/file.mp4',
  },

  // Motion Graphics
  {
    id: 'vid-mograph-1',
    title: 'Motion Graphics 01',
    category: 'Motion Graphics',
    subtitle: 'After Effects kinetic typography & UI',
    src: 'https://video.wixstatic.com/video/0b43b5_dcd318ea89534a60822868be8da60836/720p/mp4/file.mp4',
  },
  {
    id: 'vid-mograph-2',
    title: 'Motion Graphics 02',
    category: 'Motion Graphics',
    subtitle: 'Animated brand explainer sequence',
    src: 'https://video.wixstatic.com/video/0b43b5_ca34066058fb409bb65b80f79f2e367c/720p/mp4/file.mp4',
  },
  {
    id: 'vid-mograph-3',
    title: 'Motion Graphics 03',
    category: 'Motion Graphics',
    subtitle: 'Logo sting & shape choreography',
    src: 'https://video.wixstatic.com/video/0b43b5_f9d8ca4d14184823834c24ca16baed97/360p/mp4/file.mp4',
  },
  {
    id: 'vid-mograph-4',
    title: 'Motion Graphics 04',
    category: 'Motion Graphics',
    subtitle: 'Dynamic social motion loop',
    src: 'https://video.wixstatic.com/video/0b43b5_3813e24aea9b4074a6fa12f0fbf085df/360p/mp4/file.mp4',
  },

  // AI Videos
  {
    id: 'vid-ai-reequil',
    title: "Re'equil AI Product Render",
    category: 'AI Videos',
    subtitle: 'Generative commercial visual',
    src: 'https://video.wixstatic.com/video/0b43b5_b0903dad5ac74f98aa7303af55b3a27d/360p/mp4/file.mp4',
  },
  {
    id: 'vid-ai-smalltalk',
    title: 'Start The Small Talk Ad',
    category: 'AI Videos',
    subtitle: 'AI-assisted campaign commercial',
    src: 'https://video.wixstatic.com/video/0b43b5_4483f2b66c6d453babd240deffb97349/360p/mp4/file.mp4',
  },
  {
    id: 'vid-ai-flower',
    title: 'Easter Flower Concept',
    category: 'AI Videos',
    subtitle: 'Botanical AI motion film',
    src: 'https://video.wixstatic.com/video/0b43b5_662efa4a10e542a49887afa2f29ebce9/480p/mp4/file.mp4',
  },
  {
    id: 'vid-ai-mishuuu',
    title: 'Mishuuu Eid Campaign',
    category: 'AI Videos',
    subtitle: 'Festive AI storytelling reel',
    src: 'https://video.wixstatic.com/video/0b43b5_c53ae615ee6c4fda9d856bd387187168/480p/mp4/file.mp4',
  },
  {
    id: 'vid-ai-concept',
    title: 'AI Visual Direction Reel',
    category: 'AI Videos',
    subtitle: 'Experimental generative sequence',
    src: 'https://video.wixstatic.com/video/0b43b5_23eb3e82806b4281a90830fede81cfd1/480p/mp4/file.mp4',
  },
];

export const FEATURED_3D_VIDEO = {
  title: 'Nissan Skyline R34 GT-R — 3D Environment',
  subtitle: 'Full 3D automotive modeling, environment lighting, and camera animation in Blender & KeyShot.',
  src: 'https://video.wixstatic.com/video/0b43b5_75d36262b03d45e7bc19ae24703d66aa/720p/mp4/file.mp4',
};

export interface Artwork3DItem {
  id: string;
  title: string;
  subtitle: string;
  image: string;
}

export const ARTWORK_3D_ITEMS: Artwork3DItem[] = [
  {
    id: '3d-character',
    title: '3D Character Turnaround',
    subtitle: 'Stylized character sculpt & shading',
    image: wixImg('0b43b5_71a8f633366142d789a62f282936a9f8~mv2.png'),
  },
  {
    id: '3d-juice-bottle',
    title: 'Juice Packaging & 3D Bottle',
    subtitle: 'Label design + photoreal bottle render',
    image: wixImg('0b43b5_7bb8e17613244023a25a2e12a5276c8d~mv2.png'),
  },
  {
    id: '3d-render-1',
    title: 'Product Visualization 01',
    subtitle: 'Studio lighting & material study',
    image: wixImg('0b43b5_5d0394415eb74b1492d60595dccee7be~mv2.png'),
  },
  {
    id: '3d-render-2',
    title: 'Product Packaging Render 02',
    subtitle: 'Commercial 3D mockup',
    image: wixImg('0b43b5_2138cf41412f4c45b6970ad820f32460~mv2.jpg'),
  },
  {
    id: '3d-render-3',
    title: 'Hard-Surface Study 03',
    subtitle: 'Blender & KeyShot render',
    image: wixImg('0b43b5_6f05bd8bbb984cfe88f5d4b08338c8bf~mv2.jpg'),
  },
  {
    id: '3d-render-4',
    title: '3D Product Form 04',
    subtitle: 'Industrial design visualization',
    image: wixImg('0b43b5_85958ad33ae14152a254337ebfd74637~mv2.jpg'),
  },
  {
    id: '3d-render-5',
    title: '3D Studio Mockup 05',
    subtitle: 'Packaging & texture lighting',
    image: wixImg('0b43b5_c355221489d14b37a479810593509c6d~mv2.jpg'),
  },
  {
    id: '3d-render-6',
    title: '3D Concept Model 06',
    subtitle: 'Surface detailing & render',
    image: wixImg('0b43b5_c8eb33904b374beab075933cd1805b5d~mv2.png'),
  },
];

export const EXPERIENCE = [
  {
    role: 'Video Editor',
    company: 'Freed — Fintech Company',
    location: 'Gurugram',
    period: '2025 – Present',
    points: [
      'Produced brand campaign videos and graphic creatives for debt relief content.',
      'Simplified complex financial topics like debt settlement and EMI reduction into clear, engaging visual stories for social media.',
    ],
  },
  {
    role: 'Video Editor & Graphic Designer',
    company: 'PerformDigi Monetise',
    location: 'Delhi',
    period: '2024 – 2025',
    points: [
      'Delivered end-to-end 3D product modeling, graphic design, and commercial video editing.',
      'Collaborated directly with client teams to align pacing, visual style, and campaign deliverables.',
    ],
  },
  {
    role: 'Graphic Designer',
    company: 'Dora Design',
    location: 'Delhi',
    period: '2023 – 2024',
    points: [
      'Developed cohesive brand designs to grow client social presence across platforms.',
      'Created logos, Instagram carousels, marketing posts, and 3D visual assets.',
    ],
  },
];

export const EDUCATION = [
  {
    degree: 'Bachelor of Arts',
    school: 'Delhi University',
    period: '2021 – 2024',
  },
  {
    degree: 'Diploma in Animation & VFX',
    school: 'AAFT University, Noida',
    period: '2021 – 2022',
  },
  {
    degree: 'Secondary School',
    school: 'Vidya Bharti School',
    period: '2020 – 2021',
  },
];

export const CORE_SKILLS = [
  'Branding',
  'Motion Graphics',
  'AI Videos',
  'Logo Design',
  'Video Editing',
  'Product Modeling',
];

export const SOFTWARE_STACK = [
  'Adobe After Effects',
  'Adobe Premiere Pro',
  'Adobe Photoshop',
  'Adobe Illustrator',
  'Blender',
  'KeyShot',
];

export const SERVICES = [
  {
    title: 'Graphic Design',
    intent: 'Graphic Design' as const,
    tagline: 'Unleash creativity in every frame',
    items: ['Logo Design', 'Brand Identity', 'Social Media Creatives', 'Marketing Materials'],
    description:
      'Customized visual identities, logos, and campaign creatives designed to elevate brand presence across digital platforms.',
  },
  {
    title: 'Video Editing & Motion',
    intent: 'Video Editing' as const,
    tagline: 'Crafting results-driven visuals',
    items: ['Promotional Videos', 'Reels & Shorts', 'Corporate Edits', 'Motion Graphics & AI Videos'],
    description:
      'Transform raw footage into high-retention stories for marketing campaigns, social growth, and brand launches.',
  },
  {
    title: '3D Modeling & Renders',
    intent: '3D Modeling' as const,
    tagline: 'Realistic products & worlds',
    items: ['Product Modeling', '3D Mockups', 'Packaging Visualization', 'Environment Animation'],
    description:
      'Photorealistic 3D product renders, custom packaging mockups, and animated scenes crafted in Blender & KeyShot.',
  },
];
