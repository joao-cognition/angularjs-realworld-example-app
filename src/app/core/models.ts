export interface User {
  email: string;
  token: string;
  username: string;
  bio: string | null;
  image: string | null;
}

export interface Profile {
  username: string;
  bio: string | null;
  image: string | null;
  following: boolean;
}

export interface Article {
  slug: string;
  title: string;
  description: string;
  body: string;
  tagList: string[];
  createdAt: string;
  updatedAt: string;
  favorited: boolean;
  favoritesCount: number;
  author: Profile;
}

export interface ArticleDraft {
  slug?: string;
  title: string;
  description: string;
  body: string;
  tagList: string[];
}

export interface Comment {
  id: number | string;
  body: string;
  createdAt: string;
  author: Profile;
}

export interface ArticleListConfig {
  type: 'all' | 'feed';
  filters?: { tag?: string; author?: string; favorited?: string };
}

export interface ArticlesResponse {
  articles: Article[];
  articlesCount: number;
}

export type Errors = Record<string, string[]>;
