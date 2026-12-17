import { useState, useEffect, useRef, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import type { Comment } from '../../types/comment';
import { getStoredComments, saveStoredComments } from '../../data/userComments';
import './CommentSection.css';

interface CommentSectionProps {
    title?: string;
    matchId?: number;
}

export default function CommentSection({ title = 'Bình luận & Thảo luận', matchId }: CommentSectionProps) {
    const { user, isAuthenticated } = useAuth();

    // Danh sách bình luận
    const [comments, setComments] = useState<Comment[]>(() => getStoredComments());

    const [commentText, setCommentText] = useState('');
    const [sortBy, setSortBy] = useState<'newest' | 'popular'>('newest');
    const [errorMsg, setErrorMsg] = useState<string | null>(null);
    const [successMsg, setSuccessMsg] = useState<string | null>(null);
    const textareaRef = useRef<HTMLTextAreaElement | null>(null);

    // Lưu danh sách vào localStorage khi có thay đổi
    useEffect(() => {
        saveStoredComments(comments);
    }, [comments]);

    // Gửi bình luận mới
    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        setErrorMsg(null);
        setSuccessMsg(null);

        if (!isAuthenticated || !user) {
            setErrorMsg('Vui lòng đăng nhập để tham gia thảo luận.');
            return;
        }

        const trimmed = commentText.trim();
        if (!trimmed) {
            setErrorMsg('Nội dung bình luận không được để trống.');
            return;
        }

        if (trimmed.length < 3) {
            setErrorMsg('Bình luận phải có ít nhất 3 ký tự.');
            return;
        }

        const newComment: Comment = {
            id: 'cmt-' + Date.now(),
            authorId: user.id,
            authorName: user.name,
            authorAvatar: user.avatar || '',
            authorRole: user.role,
            content: trimmed,
            createdAt: 'Vừa xong',
            likes: 0,
            isLiked: false,
            matchId,
            topic: title
        };

        setComments([newComment, ...comments]);
        setCommentText('');
        setSuccessMsg('Gửi bình luận thành công!');

        setTimeout(() => {
            setSuccessMsg(null);
        }, 3000);
    };

    // Thả tim / Bỏ thả tim
    const handleToggleLike = (commentId: string) => {
        setComments(prev =>
            prev.map(c => {
                if (c.id === commentId) {
                    const isLiked = !c.isLiked;
                    return {
                        ...c,
                        isLiked,
                        likes: isLiked ? c.likes + 1 : Math.max(0, c.likes - 1)
                    };
                }
                return c;
            })
        );
    };

    // Xóa bình luận (tác giả hoặc admin)
    const handleDelete = (commentId: string) => {
        if (window.confirm('Bạn có chắc chắn muốn xóa bình luận này?')) {
            setComments(prev => prev.filter(c => c.id !== commentId));
            setSuccessMsg('Đã xóa bình luận.');
            setTimeout(() => setSuccessMsg(null), 2500);
        }
    };

    // Lọc theo matchId (nếu có) và sắp xếp
    const filteredComments = comments.filter(c =>
        c.authorId === user?.id && (matchId === undefined || c.matchId === matchId)
    );

    const sortedComments = [...filteredComments].sort((a, b) => {
        if (sortBy === 'popular') {
            return b.likes - a.likes;
        }
        return 0;
    });

    return (
        <section className="comment-section-wrapper card shadow-sm border-0 my-4 text-start">
            <div className="card-header bg-white py-3 border-bottom d-flex align-items-center justify-content-between flex-wrap gap-2">
                <div className="d-flex align-items-center gap-2">
                    <i className="bi bi-chat-left-dots-fill text-primary fs-5"></i>
                    <h5 className="mb-0 fw-bold text-dark">{title}</h5>
                    <span className="badge bg-primary rounded-pill px-2 py-1 ms-1">
                        {filteredComments.length}
                    </span>
                </div>

                {/* Sắp xếp bình luận */}
                <div className="d-flex align-items-center gap-2">
                    <span className="text-muted small">Sắp xếp:</span>
                    <div className="btn-group btn-group-sm" role="group">
                        <button
                            type="button"
                            className={`btn ${sortBy === 'newest' ? 'btn-primary' : 'btn-outline-secondary'}`}
                            onClick={() => setSortBy('newest')}
                        >
                            Mới nhất
                        </button>
                        <button
                            type="button"
                            className={`btn ${sortBy === 'popular' ? 'btn-primary' : 'btn-outline-secondary'}`}
                            onClick={() => setSortBy('popular')}
                        >
                            Phổ biến nhất
                        </button>
                    </div>
                </div>
            </div>

            <div className="card-body p-3 p-md-4 text-start">
                {/* Thông báo phản hồi */}
                {errorMsg && (
                    <div className="alert alert-danger alert-dismissible fade show d-flex align-items-center gap-2 mb-3 py-2 text-start" role="alert">
                        <i className="bi bi-exclamation-circle-fill"></i>
                        <span className="small">{errorMsg}</span>
                        <button type="button" className="btn-close" onClick={() => setErrorMsg(null)} aria-label="Close"></button>
                    </div>
                )}

                {successMsg && (
                    <div className="alert alert-success alert-dismissible fade show d-flex align-items-center gap-2 mb-3 py-2 text-start" role="alert">
                        <i className="bi bi-check-circle-fill"></i>
                        <span className="small">{successMsg}</span>
                        <button type="button" className="btn-close" onClick={() => setSuccessMsg(null)} aria-label="Close"></button>
                    </div>
                )}

                {/* Khung nhập bình luận */}
                {isAuthenticated && user ? (
                    <form onSubmit={handleSubmit} className="comment-form mb-4 p-3 bg-light rounded border text-start">
                        <div className="d-flex gap-3 align-items-start">
                            {user.avatar ? (
                                <img src={user.avatar} alt={user.name} className="comment-user-avatar rounded-circle flex-shrink-0" />
                            ) : (
                                <i className="bi bi-person-circle comment-user-avatar flex-shrink-0" aria-hidden="true"></i>
                            )}
                            <div className="flex-grow-1 text-start">
                                <div className="d-flex align-items-center gap-2 mb-2">
                                    <span className="fw-bold text-dark small">{user.name}</span>
                                    {user.role === 'admin' && (
                                        <span className="badge bg-danger" style={{ fontSize: '10px' }}>Admin</span>
                                    )}
                                </div>
                                <textarea
23130290_DangThanhTan
                                    ref={textareaRef}
                                    className="form-control comment-textarea"

                                    className="form-control comment-textarea text-start"
 main
                                    rows={3}
                                    placeholder="Viết nhận định, bình luận về trận đấu hoặc tin tức..."
                                    value={commentText}
                                    onChange={(e) => setCommentText(e.target.value)}
                                    maxLength={500}
                                />
                                <div className="d-flex justify-content-between align-items-center mt-2">
                                    <span className="text-muted small">
                                        {commentText.length}/500 ký tự
                                    </span>
                                    <button
                                        type="submit"
                                        className="btn btn-primary btn-sm px-3 d-flex align-items-center gap-1"
                                        disabled={!commentText.trim()}
                                    >
                                        <i className="bi bi-send-fill"></i>
                                        <span>Gửi bình luận</span>
                                    </button>
                                </div>
                            </div>
                        </div>
                    </form>
                ) : (
                    <div className="comment-login-prompt d-flex flex-wrap align-items-center justify-content-between gap-2 p-3 mb-4 bg-light rounded border text-start">
                        <div className="d-flex align-items-center gap-2">
                            <i className="bi bi-chat-quote text-primary fs-4"></i>
                            <span className="text-muted small">
                                Bạn cần đăng nhập để tham gia bình luận cùng cộng đồng người hâm mộ thể thao.
                            </span>
                        </div>
                        <Link to="/login" className="btn btn-primary btn-sm px-3">
                            <i className="bi bi-box-arrow-in-right me-1"></i> Đăng nhập
                        </Link>
                    </div>
                )}

                {/* Danh sách hiển thị bình luận */}
                <div className="comment-list text-start">
                    {sortedComments.length === 0 ? (
                        <div className="py-3 text-muted small text-start">
                            Chưa có bình luận nào. Hãy là người đầu tiên nêu nhận định!
                        </div>
                    ) : (
                        sortedComments.map(comment => {
                            const isAuthor = user?.id === comment.authorId;
                            const isAdmin = user?.role === 'admin';
                            const canDelete = isAuthor || isAdmin;

                            return (
                                <div key={comment.id} className="comment-item py-3 border-bottom text-start">
                                    <div className="d-flex gap-3 align-items-start">
                                        {comment.authorAvatar ? (
                                            <img
                                                src={comment.authorAvatar}
                                                alt={comment.authorName}
                                                className="comment-item-avatar rounded-circle flex-shrink-0"
                                            />
                                        ) : (
                                            <i className="bi bi-person-circle comment-item-avatar flex-shrink-0" aria-hidden="true"></i>
                                        )}
                                        <div className="flex-grow-1 text-start">
                                            <div className="d-flex justify-content-between align-items-center flex-wrap gap-1 mb-1">
                                                <div className="d-flex align-items-center gap-2">
                                                    <span className="fw-bold text-dark">{comment.authorName}</span>
                                                    {comment.authorRole === 'admin' && (
                                                        <span className="badge bg-danger" style={{ fontSize: '10px' }}>Admin</span>
                                                    )}
                                                    <span className="text-muted comment-time small">
                                                        · {comment.createdAt}
                                                    </span>
                                                    {comment.isEdited && (
                                                        <span className="text-muted fst-italic" style={{ fontSize: '11px' }}>(Đã chỉnh sửa)</span>
                                                    )}
                                                </div>

                                                {/* Nút xóa bình luận */}
                                                {canDelete && (
                                                    <button
                                                        type="button"
                                                        className="btn btn-link text-danger p-0 text-decoration-none small"
                                                        onClick={() => handleDelete(comment.id)}
                                                        title="Xóa bình luận này"
                                                    >
                                                        <i className="bi bi-trash"></i>
                                                    </button>
                                                )}
                                            </div>

                                            {/* Nội dung bình luận căn trái */}
                                            <p className="comment-content mb-2 text-dark text-start" style={{ whiteSpace: 'pre-line' }}>
                                                {comment.content}
                                            </p>

                                            {/* Nút Like & Trả lời căn trái */}
                                            <div className="d-flex align-items-center justify-content-start gap-3">
                                                <button
                                                    type="button"
                                                    className={`btn btn-sm p-0 border-0 bg-transparent comment-like-btn d-flex align-items-center gap-1 ${comment.isLiked ? 'text-danger fw-semibold' : 'text-muted'}`}
                                                    onClick={() => handleToggleLike(comment.id)}
                                                >
                                                    <i className={`bi ${comment.isLiked ? 'bi-heart-fill text-danger' : 'bi-heart'}`}></i>
                                                    <span className="small">{comment.likes > 0 ? comment.likes : 'Thích'}</span>
                                                </button>

                                                <button
                                                    type="button"
                                                    className="btn btn-sm btn-link text-muted p-0 text-decoration-none small"
                                                    onClick={() => {
                                                        if (!isAuthenticated) {
                                                            setErrorMsg('Vui lòng đăng nhập để trả lời bình luận.');
                                                            return;
                                                        }
                                                        setErrorMsg(null);
                                                        setCommentText(`@${comment.authorName} `);
                                                        textareaRef.current?.focus();
                                                    }}
                                                >
                                                    <i className="bi bi-reply me-1"></i>Trả lời
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            );
                        })
                    )}
                </div>
            </div>
        </section>
    );
}