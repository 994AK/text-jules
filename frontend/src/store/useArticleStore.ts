import { create } from 'zustand';

export interface Article {
  id: string;
  title: string;
  status: 'draft' | 'published';
  createdAt: string;
}

interface ArticleState {
  articles: Article[];
  loading: boolean;
  fetchArticles: () => Promise<void>;
  addArticle: (article: Omit<Article, 'id' | 'createdAt'>) => void;
  updateArticle: (id: string, updatedFields: Partial<Omit<Article, 'id' | 'createdAt'>>) => void;
  deleteArticle: (id: string) => void;
}

const mockData: Article[] = [
  {
    id: '1',
    title: 'React 18 新特性解析',
    status: 'published',
    createdAt: new Date().toISOString(),
  },
  {
    id: '2',
    title: 'TypeScript 高级类型指南',
    status: 'draft',
    createdAt: new Date().toISOString(),
  },
  {
    id: '3',
    title: 'Zustand 状态管理最佳实践',
    status: 'published',
    createdAt: new Date().toISOString(),
  },
];

export const useArticleStore = create<ArticleState>((set) => ({
  articles: [],
  loading: false,

  fetchArticles: async () => {
    set({ loading: true });
    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 800));
    set({ articles: mockData, loading: false });
  },

  addArticle: (article) => {
    set((state) => {
      const newArticle: Article = {
        ...article,
        id: Math.random().toString(36).substr(2, 9),
        createdAt: new Date().toISOString(),
      };
      return {
        articles: [newArticle, ...state.articles],
      };
    });
  },

  updateArticle: (id, updatedFields) => {
    set((state) => ({
      articles: state.articles.map((article) =>
        article.id === id ? { ...article, ...updatedFields } : article
      ),
    }));
  },

  deleteArticle: (id) => {
    set((state) => ({
      articles: state.articles.filter((article) => article.id !== id),
    }));
  },
}));
