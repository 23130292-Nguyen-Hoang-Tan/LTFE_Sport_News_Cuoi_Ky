export interface NewsType {
    id: string | number;
    sourceUrl?: string;
    title: string;
    description?: string;
    summary?: string;
    content?: string;
    imageUrl: string;
    category?: string;
    createdAt?: string;
    author?: string;
    viewsCount?: number;
    commentsCount?: number;
}