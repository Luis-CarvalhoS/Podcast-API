export interface Episode {
  id: string;
  podcastId: string;
  title: string;
  description?: string;
  audioUrl?: string;
  coverUrl?: string;
  durationSeconds?: number;
  publishedAt?: string;
  createdAt: string;
  updatedAt: string;
}
