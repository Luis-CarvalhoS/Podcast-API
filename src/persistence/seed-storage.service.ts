import { Injectable, Logger } from '@nestjs/common';
import { promises as fs } from 'fs';
import { dirname, join } from 'path';
import { Episode } from '../episodes/entities/episode.entity';
import { Podcast } from '../podcasts/entities/podcast.entity';

interface SeedData {
  podcasts: Podcast[];
  episodes: Episode[];
}

@Injectable()
export class SeedStorageService {
  private readonly logger = new Logger(SeedStorageService.name);
  private readonly filePath = join(process.cwd(), 'data', 'seed.json');
  private cache: SeedData | null = null;
  private readonly shouldPersist = process.env.NODE_ENV !== 'test';

  async getPodcasts(): Promise<Podcast[]> {
    const data = await this.load();
    return data.podcasts.map((podcast) => ({ ...podcast }));
  }

  async savePodcasts(podcasts: Podcast[]): Promise<void> {
    const data = await this.load();
    data.podcasts = podcasts.map((podcast) => ({ ...podcast }));
    await this.persist(data);
  }

  async getEpisodes(): Promise<Episode[]> {
    const data = await this.load();
    return data.episodes.map((episode) => ({ ...episode }));
  }

  async saveEpisodes(episodes: Episode[]): Promise<void> {
    const data = await this.load();
    data.episodes = episodes.map((episode) => ({ ...episode }));
    await this.persist(data);
  }

  private async load(): Promise<SeedData> {
    if (this.cache) {
      return this.cache;
    }

    await this.ensureSeedFile();

    const raw = await fs.readFile(this.filePath, 'utf8');
    try {
      const parsed = JSON.parse(raw) as Partial<SeedData>;
      this.cache = {
        podcasts: parsed.podcasts ?? [],
        episodes: parsed.episodes ?? [],
      };
      return this.cache;
    } catch {
      this.logger.error(
        'Failed to parse seed file. Falling back to empty data.',
      );
      this.cache = { podcasts: [], episodes: [] };
      return this.cache;
    }
  }

  private async persist(data: SeedData): Promise<void> {
    this.cache = data;

    if (!this.shouldPersist) {
      return;
    }

    const serialized = JSON.stringify(data, null, 2);
    await this.ensureSeedFile();
    await fs.writeFile(this.filePath, serialized, 'utf8');
  }

  private async ensureSeedFile(): Promise<void> {
    try {
      await fs.access(this.filePath);
    } catch {
      const defaultContent: SeedData = { podcasts: [], episodes: [] };
      await fs.mkdir(dirname(this.filePath), { recursive: true });
      await fs.writeFile(
        this.filePath,
        JSON.stringify(defaultContent, null, 2),
        'utf8',
      );
    }
  }
}
