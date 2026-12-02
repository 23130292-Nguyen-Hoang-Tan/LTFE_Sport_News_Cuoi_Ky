import type { Comment } from '../types/comment';

export const COMMENTS_STORAGE_KEY = 'thethao247_comments_list';

export function getStoredComments(): Comment[] {
    try {
        const saved = localStorage.getItem(COMMENTS_STORAGE_KEY);
        if (saved) {
            return JSON.parse(saved);
        }
    } catch (e) {
        console.error('Lỗi khi đọc comments từ localStorage:', e);
    }
    return [];
}

export function saveStoredComments(comments: Comment[]): void {
    localStorage.setItem(COMMENTS_STORAGE_KEY, JSON.stringify(comments));
}
