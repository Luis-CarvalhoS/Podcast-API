import { NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { Episode } from '../episodes/entities/episode.entity';
import { EpisodesService } from '../episodes/episodes.service';
import { Podcast } from './entities/podcast.entity';
import { PodcastsService } from './podcasts.service';
import { PodcastsRepository } from './repositories/podcasts.repository';

const createPodcast = (override: Partial<Podcast> = {}): Podcast => ({
  id: override.id ?? 'podcast-1',
  title: override.title ?? 'Tech Talks Daily',
  description: override.description,
  coverUrl: override.coverUrl,
  createdAt: override.createdAt ?? '2025-01-01T08:00:00.000Z',
  updatedAt: override.updatedAt ?? '2025-01-01T10:00:00.000Z',
});

const createEpisode = (override: Partial<Episode> = {}): Episode => ({
  id: override.id ?? 'episode-1',
  podcastId: override.podcastId ?? 'podcast-1',
  title: override.title ?? 'Episode 1',
  description: override.description,
  audioUrl: override.audioUrl,
  coverUrl: override.coverUrl,
  durationSeconds: override.durationSeconds,
  publishedAt: override.publishedAt,
  createdAt: override.createdAt ?? '2025-01-01T09:00:00.000Z',
  updatedAt: override.updatedAt ?? '2025-01-01T09:30:00.000Z',
});

describe('PodcastsService', () => {
  let service: PodcastsService;
  let repository: jest.Mocked<PodcastsRepository>;
  let episodesService: jest.Mocked<EpisodesService>;

  beforeEach(async () => {
    jest.useFakeTimers().setSystemTime(new Date('2025-03-02T12:00:00.000Z'));

    repository = {
      findAll: jest.fn(),
      findOne: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
      replaceAll: jest.fn(),
    } as unknown as jest.Mocked<PodcastsRepository>;

    episodesService = {
      findAllForPodcast: jest.fn(),
      removeByPodcast: jest.fn(),
    } as unknown as jest.Mocked<EpisodesService>;

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PodcastsService,
        { provide: PodcastsRepository, useValue: repository },
        { provide: EpisodesService, useValue: episodesService },
      ],
    }).compile();

    service = module.get(PodcastsService);
  });

  afterEach(() => {
    jest.useRealTimers();
    jest.clearAllMocks();
  });

  it('lists podcasts applying search filter and sorting by updatedAt', () => {
    const older = createPodcast({
      id: 'podcast-2',
      title: 'Legacy Show',
      updatedAt: '2024-12-01T10:00:00.000Z',
    });
    const newer = createPodcast({
      id: 'podcast-1',
      title: 'AI Metrics',
      description: 'Weekly deep dives into SaaS metrics.',
      updatedAt: '2025-02-01T10:00:00.000Z',
    });
    repository.findAll.mockReturnValue([older, newer]);

    const result = service.findAll({ page: 1, limit: 5, q: 'metrics' });

    expect(result.data).toEqual([newer]);
    expect(result.meta.total).toBe(1);
    expect(result.meta.page).toBe(1);
    expect(result.meta.limit).toBe(5);
  });

  it('returns podcast without episodes by default', () => {
    const podcast = createPodcast();
    repository.findOne.mockReturnValue(podcast);

    const result = service.findOne(podcast.id);

    expect(result).toEqual(podcast);
    expect(episodesService.findAllForPodcast.mock.calls).toHaveLength(0);
  });

  it('includes episodes when requested', () => {
    const podcast = createPodcast();
    const episodes = [createEpisode()];
    repository.findOne.mockReturnValue(podcast);
    episodesService.findAllForPodcast.mockReturnValue(episodes);

    const result = service.findOne(podcast.id, true);

    expect(result).toEqual({ ...podcast, episodes });
    expect(episodesService.findAllForPodcast.mock.calls[0][0]).toBe(podcast.id);
  });

  it('throws when podcast is missing', () => {
    repository.findOne.mockReturnValue(undefined);
    expect(() => service.findOne('missing')).toThrow(NotFoundException);
  });

  it('creates a podcast with timestamps', async () => {
    repository.create.mockImplementation((payload) =>
      Promise.resolve({
        ...payload,
        id: 'generated',
      } as Podcast),
    );

    const result = await service.create({ title: 'New Cast' });

    expect(repository.create.mock.calls[0][0]).toMatchObject({
      title: 'New Cast',
      createdAt: '2025-03-02T12:00:00.000Z',
      updatedAt: '2025-03-02T12:00:00.000Z',
    });
    expect(result.id).toBe('generated');
  });

  it('updates an existing podcast and refreshes updatedAt', async () => {
    const podcast = createPodcast();
    repository.findOne.mockReturnValue(podcast);
    repository.update.mockResolvedValue({
      ...podcast,
      title: 'Renamed',
      updatedAt: '2025-03-02T12:00:00.000Z',
    });

    const updated = await service.update(podcast.id, { title: 'Renamed' });

    expect(repository.update.mock.calls[0]).toEqual([
      podcast.id,
      { title: 'Renamed', updatedAt: '2025-03-02T12:00:00.000Z' },
    ]);
    expect(updated.title).toBe('Renamed');
  });

  it('throws when updating a missing podcast', async () => {
    repository.findOne.mockReturnValue(undefined);

    await expect(
      service.update('missing', { title: 'X' }),
    ).rejects.toBeInstanceOf(NotFoundException);
  });

  it('removes a podcast and cascades to episodes', async () => {
    repository.delete.mockResolvedValue(true);

    await service.remove('podcast-1');

    expect(repository.delete.mock.calls[0][0]).toBe('podcast-1');
    expect(episodesService.removeByPodcast.mock.calls[0][0]).toBe('podcast-1');
  });

  it('throws when removing a missing podcast', async () => {
    repository.delete.mockResolvedValue(false);

    await expect(service.remove('missing')).rejects.toBeInstanceOf(
      NotFoundException,
    );
  });

  it('ensures podcast exists or throws', () => {
    const podcast = createPodcast();
    repository.findOne.mockReturnValue(podcast);

    expect(service.ensureExists(podcast.id)).toEqual(podcast);

    repository.findOne.mockReturnValue(undefined);
    expect(() => service.ensureExists('missing')).toThrow(NotFoundException);
  });
});
