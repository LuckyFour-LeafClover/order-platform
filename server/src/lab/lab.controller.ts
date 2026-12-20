import { Controller, Get } from '@nestjs/common';
import { LabService } from './lab.service.js';
import type { GalleryAlbum, LabGroup } from './lab.types.js';

@Controller('lab')
export class LabController {
  constructor(private readonly labService: LabService) {}

  @Get('team')
  async getTeam(): Promise<{ data: LabGroup[] }> {
    const groups = await this.labService.listTeamGroups();

    return {
      data: groups,
    };
  }

  @Get('gallery')
  async getGallery(): Promise<{ data: GalleryAlbum[] }> {
    const albums = await this.labService.listGalleryAlbums();

    return {
      data: albums,
    };
  }
}
