import { Injectable } from '@nestjs/common';
import type { QueryResultRow } from 'pg';
import { DatabaseService } from '../database/database.service.js';
import type {
  GalleryAlbum,
  GalleryImage,
  LabGroup,
  LabMember,
} from './lab.types.js';

interface LabGroupRow extends QueryResultRow {
  group_id: string;
  group_slug: string;
  group_name: string;
  group_description: string;
  group_cover_image_url: string | null;
  member_id: string | null;
  member_name: string | null;
  member_position: string | null;
  member_bio: string | null;
  member_avatar_url: string | null;
  member_email: string | null;
}

interface GalleryAlbumRow extends QueryResultRow {
  album_id: string;
  album_slug: string;
  album_title: string;
  album_description: string;
  album_cover_image_url: string | null;
  album_event_date: string | null;
  image_id: string | null;
  image_url: string | null;
  image_caption: string | null;
  image_alt_text: string | null;
}

const LIST_LAB_GROUPS_SQL = `
  SELECT
    g.id                    AS group_id,
    g.slug                  AS group_slug,
    g.name                  AS group_name,
    g.description           AS group_description,
    g.cover_image_url       AS group_cover_image_url,

    m.id                    AS member_id,
    m.name                  AS member_name,
    m.position              AS member_position,
    m.bio                   AS member_bio,
    m.avatar_url            AS member_avatar_url,
    m.email                 AS member_email
  FROM lab_groups g
  LEFT JOIN lab_members m
    ON m.group_id = g.id
   AND m.is_visible = TRUE
  WHERE g.is_visible = TRUE
  ORDER BY
    g.sort_order,
    g.id,
    m.sort_order,
    m.id
`;

const LIST_GALLERY_ALBUMS_SQL = `
  SELECT
    a.id                    AS album_id,
    a.slug                  AS album_slug,
    a.title                 AS album_title,
    a.description           AS album_description,
    a.cover_image_url       AS album_cover_image_url,
    a.event_date::text      AS album_event_date,

    i.id                    AS image_id,
    i.image_url             AS image_url,
    i.caption               AS image_caption,
    i.alt_text              AS image_alt_text
  FROM gallery_albums a
  LEFT JOIN gallery_images i
    ON i.album_id = a.id
   AND i.is_visible = TRUE
  WHERE a.is_visible = TRUE
  ORDER BY
    a.sort_order,
    a.id,
    i.sort_order,
    i.id
`;

@Injectable()
export class LabRepository {
  constructor(private readonly database: DatabaseService) {}

  async listLabGroupsWithMembers(): Promise<LabGroup[]> {
    const { rows } =
      await this.database.query<LabGroupRow>(LIST_LAB_GROUPS_SQL);

    const groupsById = new Map<string, LabGroup>();

    for (const row of rows) {
      if (!groupsById.has(row.group_id)) {
        groupsById.set(row.group_id, {
          id: row.group_id,
          slug: row.group_slug,
          name: row.group_name,
          description: row.group_description,
          coverImageUrl: row.group_cover_image_url,
          members: [],
        });
      }

      if (row.member_id !== null) {
        const member: LabMember = {
          id: row.member_id,
          name: row.member_name as string,
          position: row.member_position as string,
          bio: row.member_bio as string,
          avatarUrl: row.member_avatar_url,
          email: row.member_email,
        };

        groupsById.get(row.group_id)?.members.push(member);
      }
    }

    return [...groupsById.values()];
  }

  async listGalleryAlbumsWithImages(): Promise<GalleryAlbum[]> {
    const { rows } = await this.database.query<GalleryAlbumRow>(
      LIST_GALLERY_ALBUMS_SQL,
    );

    const albumsById = new Map<string, GalleryAlbum>();

    for (const row of rows) {
      if (!albumsById.has(row.album_id)) {
        albumsById.set(row.album_id, {
          id: row.album_id,
          slug: row.album_slug,
          title: row.album_title,
          description: row.album_description,
          coverImageUrl: row.album_cover_image_url,
          eventDate: row.album_event_date,
          images: [],
        });
      }

      if (row.image_id !== null) {
        const image: GalleryImage = {
          id: row.image_id,
          imageUrl: row.image_url as string,
          caption: row.image_caption as string,
          altText: row.image_alt_text as string,
        };

        albumsById.get(row.album_id)?.images.push(image);
      }
    }

    return [...albumsById.values()];
  }
}
