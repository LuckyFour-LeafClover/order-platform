export interface LabMember {
  id: string;
  name: string;
  position: string;
  bio: string;
  avatarUrl: string | null;
  email: string | null;
}

export interface LabGroup {
  id: string;
  slug: string;
  name: string;
  description: string;
  coverImageUrl: string | null;
  members: LabMember[];
}

export interface GalleryImage {
  id: string;
  imageUrl: string;
  caption: string;
  altText: string;
}

export interface GalleryAlbum {
  id: string;
  slug: string;
  title: string;
  description: string;
  coverImageUrl: string | null;
  eventDate: string | null;
  images: GalleryImage[];
}
