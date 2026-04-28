export type GenerateResponse = {
  draft: string;
  refined: string;
  hashtags: string;
};

export type Draft = {
  id: string;
  user_id: string;
  title?: string;
  content: string;
  status: string;
  metadata?: Record<string, any>;
  created_at?: string;
};

export type ImproveResponse = Draft;

