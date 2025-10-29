import { NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { Episode } from './entities/episode.entity';
import { EpisodesService } from './episodes.service';
import { EpisodesRepository } from './repositories/episodes.repository';

const createEpisode = (override: Partial<Episode> = {}): Episode => ({
  id: override.id ?? 'episode-1',
  podcastId: override.podcastId ?? 'podcast-1',
  title: override.title ?? 'Episode Title',
  description: override.description,
  audioUrl: override.audioUrl,
  coverUrl: override.coverUrl,
  durationSeconds: override.durationSeconds,
  publishedAt: override.publishedAt,
  createdAt: override.createdAt ?? '2025-01-01T08:00:00.000Z',
  updatedAt: override.updatedAt ?? '2025-01-01T09:00:00.000Z',
});

describe('EpisodesService', () => {
  let service: EpisodesService;
  let repository: jest.Mocked<EpisodesRepository>;

  beforeEach(async () => {
    jest.useFakeTimers().setSystemTime(new Date('2025-03-01T12:00:00.000Z'));

    repository = {
      findAllByPodcastId: jest.fn(),
      findOne: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
      deleteByPodcastId: jest.fn(),
    } as unknown as jest.Mocked<EpisodesRepository>;

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        EpisodesService,
        { provide: EpisodesRepository, useValue: repository },
      ],
    }).compile();

    service = module.get<EpisodesService>(EpisodesService);
  });

  afterEach(() => {
    jest.useRealTimers();
    jest.clearAllMocks();
  });

  it('lists episodes with pagination and published filter', () => {
    const published = createEpisode({
      id: 'episode-2',
      publishedAt: '2025-02-01T09:00:00.000Z',
      updatedAt: '2025-02-01T09:00:00.000Z',
    });
    const draft = createEpisode({
      id: 'episode-3',
      publishedAt: undefined,
      updatedAt: '2025-01-01T10:00:00.000Z',
    });

    repository.findAllByPodcastId.mockReturnValue([draft, published]);

    const result = service.listByPodcast('podcast-1', {
      page: 1,
      limit: 10,
      published: true,
    });

    expect(repository.findAllByPodcastId.mock.calls[0]).toEqual(['podcast-1']);
    expect(result.meta.total).toBe(1);
    expect(result.data).toEqual([published]);
  });

  it('orders episodes by publish date descending', () => {
    const older = createEpisode({
      id: 'episode-older',
      publishedAt: '2025-01-01T08:00:00.000Z',
    });
    const newer = createEpisode({
      id: 'episode-newer',
      publishedAt: '2025-02-01T08:00:00.000Z',
    });
    repository.findAllByPodcastId.mockReturnValue([older, newer]);

    const result = service.listByPodcast('podcast-1', { page: 1, limit: 10 });

    expect(result.data[0].id).toBe('episode-newer');
    expect(result.data[1].id).toBe('episode-older');
  });

  it('returns episode when it belongs to the podcast', () => {
    const episode = createEpisode();
    repository.findOne.mockReturnValue(episode);

    expect(service.findOne('podcast-1', 'episode-1')).toEqual(episode);
  });

  it('throws when episode does not exist or belongs to another podcast', () => {
    repository.findOne.mockReturnValue(undefined);
    expect(() => service.findOne('podcast-1', 'episode-unknown')).toThrow(
      NotFoundException,
    );

    const otherPodcastEpisode = createEpisode({ podcastId: 'podcast-2' });
    repository.findOne.mockReturnValue(otherPodcastEpisode);
    expect(() => service.findOne('podcast-1', otherPodcastEpisode.id)).toThrow(
      NotFoundException,
    );
  });

  it('creates a new episode with timestamps and repository persistence', async () => {
    repository.create.mockImplementation((payload) =>
      Promise.resolve({
        ...payload,
        id: 'generated-id',
      }),
    );

    const result = await service.create('podcast-1', {
      title: 'New Episode',
      description: 'A description',
    });

    expect(repository.create.mock.calls[0][0]).toMatchObject({
      podcastId: 'podcast-1',
      title: 'New Episode',
      createdAt: '2025-03-01T12:00:00.000Z',
      updatedAt: '2025-03-01T12:00:00.000Z',
    });
    expect(result.id).toBe('generated-id');
  });

  it('updates an existing episode and refreshes updatedAt', async () => {
    const existing = createEpisode();
    repository.findOne.mockReturnValue(existing);
    repository.update.mockResolvedValue({
      ...existing,
      title: 'Edited',
      updatedAt: '2025-03-01T12:00:00.000Z',
    });

    const updated = await service.update('podcast-1', existing.id, {
      title: 'Edited',
    });

    expect(repository.update.mock.calls[0]).toEqual([
      existing.id,
      {
        title: 'Edited',
        updatedAt: '2025-03-01T12:00:00.000Z',
      },
    ]);
    expect(updated.title).toBe('Edited');
  });

  it('throws when updating a missing episode', async () => {
    repository.findOne.mockReturnValue(undefined);

    await expect(
      service.update('podcast-1', 'missing', { title: 'X' }),
    ).rejects.toBeInstanceOf(NotFoundException);
  });

  it('removes an episode that belongs to the podcast', async () => {
    const episode = createEpisode();
    repository.findOne.mockReturnValue(episode);
    repository.delete.mockResolvedValue(true);

    await service.remove('podcast-1', episode.id);

    expect(repository.delete.mock.calls[0][0]).toBe(episode.id);
  });

  it('throws when removing a missing episode', async () => {
    repository.findOne.mockReturnValue(undefined);

    await expect(service.remove('podcast-1', 'missing')).rejects.toBeInstanceOf(
      NotFoundException,
    );
  });

  it('removes all episodes for a podcast', async () => {
    await service.removeByPodcast('podcast-1');
    expect(repository.deleteByPodcastId.mock.calls[0][0]).toBe('podcast-1');
  });

  it('returns all episodes for a podcast', () => {
    const episodes = [createEpisode({ id: 'episode-1' })];
    repository.findAllByPodcastId.mockReturnValue(episodes);

    expect(service.findAllForPodcast('podcast-1')).toEqual(episodes);
  });
});
