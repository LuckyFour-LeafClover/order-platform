import { Injectable } from '@nestjs/common';
import { LabRepository } from './lab.repository.js';
import type { GalleryAlbum, LabGroup } from './lab.types.js';

@Injectable()
export class LabService {
  constructor(private readonly labRepository: LabRepository) {}

  listTeamGroups(): Promise<LabGroup[]> {
    return this.labRepository.listLabGroupsWithMembers();
  }

  listGalleryAlbums(): Promise<GalleryAlbum[]> {
    return this.labRepository.listGalleryAlbumsWithImages();
  }
}
