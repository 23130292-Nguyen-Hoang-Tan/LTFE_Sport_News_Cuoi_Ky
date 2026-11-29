import type { Comment } from '../types/comment';

export const COMMENTS_STORAGE_KEY = 'thethao247_comments_list';

export const DEFAULT_USER_COMMENTS: Comment[] = [
    {
        id: 'cmt-1',
        authorId: 'user-002',
        authorName: 'Anh7CR7',
        authorAvatar: 'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?w=100&auto=format&fit=crop&q=80',
        authorRole: 'user',
        content: 'Trận đấu quá kịch tính! Arsenal đá nửa đầu trận rất hay nhưng hiệp 2 Chelsea phản công sắc nét. Đáng khen cho Palmer và Ødegaard.',
        createdAt: '15 phút trước',
        likes: 12,
        isLiked: false,
        topic: 'Arsenal 2-1 Chelsea • Ngoại Hạng Anh'
    },
    {
        id: 'cmt-2',
        authorId: 'user-003',
        authorName: 'Người Dùng Thể Thao',
        authorAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80',
        authorRole: 'user',
        content: 'Pha va chạm ở phút 42 căng thẳng thật sự, trọng tài rút thẻ đỏ là chuẩn xác. Hy vọng hai đội tiếp tục giữ tinh thần cống hiến ở các vòng tới!',
        createdAt: '45 phút trước',
        likes: 8,
        isLiked: false,
        topic: 'Arsenal 2-1 Chelsea • Ngoại Hạng Anh'
    },
    {
        id: 'cmt-3',
        authorId: 'user-001',
        authorName: 'Đặng Thanh Tân',
        authorAvatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&auto=format&fit=crop&q=80',
        authorRole: 'admin',
        content: 'Chiến thuật của hai đội trận này rất linh hoạt và đáng học hỏi. Trận derby London luôn mang lại cảm xúc bùng nổ cho người hâm mộ! 🔥⚽',
        createdAt: '2 giờ trước',
        likes: 24,
        isLiked: false,
        topic: 'Diễn đàn Thể Thao 247'
    }
];

export function getStoredComments(): Comment[] {
    try {
        const saved = localStorage.getItem(COMMENTS_STORAGE_KEY);
        if (saved) {
            return JSON.parse(saved);
        }
    } catch (e) {
        console.error('Lỗi khi đọc comments từ localStorage:', e);
    }
    return DEFAULT_USER_COMMENTS;
}

export function saveStoredComments(comments: Comment[]): void {
    try {
        localStorage.setItem(COMMENTS_STORAGE_KEY, JSON.stringify(comments));
    } catch (e) {
        console.error('Lỗi khi ghi comments vào localStorage:', e);
    }
}
