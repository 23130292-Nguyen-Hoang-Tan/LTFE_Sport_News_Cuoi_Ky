import { useEffect, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { getStoredComments, saveStoredComments } from '../../data/userComments';
import type { Comment } from '../../types/comment';
import CommentItem from "./CommentItem.tsx";
import './NewsComment.css';

interface NewsCommentProps {
    articleId: string | number;
    articleTitle: string;
}

export default function NewsComments({ articleId, articleTitle }: NewsCommentProps) {
    const { user, isAuthenticated } = useAuth();
    const [comments, setComments] = useState<Comment[]>([]);
    const [commentText, setCommentText] = useState('');
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState<string | null>(null);

    useEffect(() => {
        const syncComments = () => {
            try {
                setComments(
                    getStoredComments().filter((comment) =>
                        comment.articleId === String(articleId) && comment.authorId === user?.id
                    )
                );
                setError(null);
            } catch (loadError) {
                setError(loadError instanceof Error ? loadError.message : 'Không thể tải bình luận.');
            }
        };

        syncComments();
        window.addEventListener('storage', syncComments);
        return () => window.removeEventListener('storage', syncComments);
    }, [articleId, user?.id]);

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        setError(null);
        setSuccess(null);

        const content = commentText.trim();
        if (content.length < 3) {
            setError('Bình luận phải có ít nhất 3 ký tự.');
            return;
        }
        if (!user) {
            setError('Vui lòng đăng nhập để bình luận.');
            return;
        }

        const newComment: Comment = {
            id: `cmt-${Date.now()}-${Math.random().toString(36).slice(2)}`,
            authorId: user.id,
            authorName: user.name,
            authorAvatar: user.avatar || '',
            authorRole: user.role,
            content,
            createdAt: new Date().toLocaleString('vi-VN'),
            likes: 0,
            isLiked: false,
            articleId: String(articleId),
            topic: articleTitle,
        };

        try {
            const updatedComments = [newComment, ...getStoredComments()];
            saveStoredComments(updatedComments);
            setComments(updatedComments.filter((comment) =>
                comment.articleId === String(articleId) && comment.authorId === user.id
            ));
            setCommentText('');
            setSuccess('Đã đăng bình luận.');
        } catch (saveError) {
            setError(saveError instanceof Error ? saveError.message : 'Không thể lưu bình luận.');
        }
    };

    return (
        <section className="news-comments-section mt-4">
            {/* header bình luận */}
            <div className="comments-header d-flex align-items-center gap-2 mb-3">
                <i className="bi bi-chat-square-dots-fill comments-icon"></i>
                <h3 className="comments-title m-0">Bình luận</h3>
            </div>

            <div className="comment-input-box mb-3">
                {isAuthenticated && user ? (
                    <form onSubmit={handleSubmit}>
                        <label htmlFor="news-comment-input" className="form-label fw-semibold">
                            Viết bình luận với tên {user.name}
                        </label>
                        <textarea
                            id="news-comment-input"
                            className="form-control mb-2"
                            rows={3}
                            maxLength={1000}
                            value={commentText}
                            onChange={(event) => setCommentText(event.target.value)}
                            placeholder="Chia sẻ ý kiến của bạn..."
                            required
                        />
                        <div className="d-flex justify-content-between align-items-center gap-2">
                            <small className="text-muted">{commentText.length}/1000</small>
                            <button type="submit" className="btn btn-primary" disabled={!commentText.trim()}>
                                Đăng bình luận
                            </button>
                        </div>
                    </form>
                ) : (
                    <p className="m-0 text-muted">
                        Vui lòng <Link to="/login" className="login-link fw-bold">Đăng nhập</Link> để bình luận
                    </p>
                )}
            </div>

            {error && <p className="text-danger small" role="alert">{error}</p>}
            {success && <p className="text-success small" role="status">{success}</p>}

            <div className="comments-list mb-3">
                {comments.map((comment) => (
                    <CommentItem key={comment.id} comment={comment} />
                ))}
                {comments.length === 0 && (
                    <p className="text-muted text-center py-3 mb-0">
                        Chưa có bình luận nào. Hãy là người đầu tiên bình luận!
                    </p>
                )}
            </div>

            <div className="text-end text-muted mb-3" style={{ fontSize: '13px' }}>
                {comments.length} bình luận
            </div>
        </section>            
);
}