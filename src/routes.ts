export type SectionId = 'about' | 'graphics' | 'videos' | '3d-art';

export type ContactIntent =
  | 'Graphic Design'
  | 'Video Editing'
  | '3D Modeling'
  | 'General Inquiry';

export const NAV_SECTIONS: { id: SectionId; label: string }[] = [
  { id: 'about', label: 'About' },
  { id: 'graphics', label: 'Graphics' },
  { id: 'videos', label: 'Videos' },
  { id: '3d-art', label: '3D Art' },
];
