import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import type { Comment } from '../../types/comment';
import { getStoredComments, saveStoredComments } from '../../data/userComments';
import './UserCommentsPage.css';

const TOPIC_OPTIONS = [
    'Diễn đàn Thể Thao 247',
    'Arsenal 2-1 Chelsea • Ngoại Hạng Anh',
    'Cúp C1 • UEFA Champions League',
    'Thảo luận chuyển nhượng'
];

export default function UserCommentsPage() {
    const { user, isAuthenticated } = useAuth();

    const [allComments, setAllComments] = useState<Comment[]>(() => getStoredComments());
    const [searchQuery, setSearchQuery] = useState('');
    const [sortBy, setSortBy] = useState<'newest' | 'popular'>('newest');
    const [newCommentText, setNewCommentText] = useState('');
    const [selectedTopic, setSelectedTopic] = useState(TOPIC_OPTIONS[0]);

    // State chỉnh sửa bình luận trực tiếp (gắn kèm ownerId để tránh sót trạng thái khi đổi tài khoản)
    const [editingId, setEditingId] = useState<string | null>(null);
    const [editingOwnerId, setEditingOwnerId] = useState<string | null>(null);
    const [editingText, setEditingText] = useState('');

    const [feedbackMsg, setFeedbackMsg] = useState<{ type: 'success' | 'danger'; text: string } | null>(null);

    if (!isAuthenticated || !user) {
        return (
            <div className="user-comments-wrapper py-5">
                <div className="container">
                    <div className="card border-0 shadow-sm text-center p-4 mx-auto" style={{ maxWidth: '460px' }}>
                        <div className="my-3 text-primary">
                            <i className="bi bi-chat-heart display-3"></i>
                        </div>
                        <h4 className="fw-bold text-dark">Bạn chưa đăng nhập</h4>
                        <p className="text-muted small mb-3">
                            Vui lòng đăng nhập để xem sở thích thể thao và quản lý tất cả các bình luận bạn đã đăng.
                        </p>
                        <Link to="/login" className="btn btn-primary px-4">
                            <i className="bi bi-box-arrow-in-right me-2"></i>Đăng nhập ngay
                        </Link>
                    </div>
                </div>
            </div>
        );
    }

    // Lọc các bình luận thuộc về người dùng đang đăng nhập
    const myComments = allComments.filter(c => c.authorId === user.id);
    const totalLikes = myComments.reduce((sum, c) => sum + c.likes, 0);

    // Lọc theo từ khóa tìm kiếm và sắp xếp
    const filteredComments = myComments
        .filter(c =>
            c.content.toLowerCase().includes(searchQuery.trim().toLowerCase()) ||
            (c.topic && c.topic.toLowerCase().includes(searchQuery.trim().toLowerCase()))
        )
        .sort((a, b) => (sortBy === 'popular' ? b.likes - a.likes : 0));

    // Thêm bình luận mới trực tiếp
    const handleAddComment = (e: FormEvent) => {
        e.preventDefault();
        setFeedbackMsg(null);

        const trimmed = newCommentText.trim();
        if (!trimmed || trimmed.length < 3) {
            setFeedbackMsg({ type: 'danger', text: 'Nội dung bình luận phải có ít nhất 3 ký tự.' });
            return;
        }

        const newComment: Comment = {
            id: 'cmt-' + Date.now(),
            authorId: user.id,
            authorName: user.name,
            authorAvatar: user.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&auto=format&fit=crop&q=80',
            authorRole: user.role,
            content: trimmed,
            createdAt: 'Vừa xong',
            likes: 0,
            isLiked: false,
            topic: selectedTopic
        };

        const updated = [newComment, ...allComments];
        setAllComments(updated);
        saveStoredComments(updated);
        setNewCommentText('');
        setFeedbackMsg({ type: 'success', text: 'Đã đăng bình luận mới thành công!' });
        setTimeout(() => setFeedbackMsg(null), 3000);
    };

    // Bắt đầu chỉnh sửa bình luận
    const handleStartEdit = (cmt: Comment) => {
        setEditingId(cmt.id);
        setEditingOwnerId(user.id);
        setEditingText(cmt.content);
        setFeedbackMsg(null);
    };

    // Lưu chỉnh sửa bình luận
    const handleSaveEdit = (id: string) => {
        const trimmed = editingText.trim();
        if (!trimmed || trimmed.length < 3) {
            setFeedbackMsg({ type: 'danger', text: 'Nội dung bình luận phải có ít nhất 3 ký tự.' });
            return;
        }

        const updated = allComments.map(c =>
            c.id === id ? { ...c, content: trimmed, isEdited: true } : c
        );
        setAllComments(updated);
        saveStoredComments(updated);
        setEditingId(null);
        setEditingText('');
        setFeedbackMsg({ type: 'success', text: 'Đã cập nhật nội dung bình luận!' });
        setTimeout(() => setFeedbackMsg(null), 2500);
    };

    // Xóa bình luận của người dùng
    const handleDeleteComment = (id: string) => {
        if (window.confirm('Bạn có chắc chắn muốn xóa bình luận này không?')) {
            const updated = allComments.filter(c => c.id !== id);
            setAllComments(updated);
            saveStoredComments(updated);
            if (editingId === id) {
                setEditingId(null);
            }
            setFeedbackMsg({ type: 'success', text: 'Đã xóa bình luận!' });
            setTimeout(() => setFeedbackMsg(null), 2500);
        }
    };

    return (
        <div className="user-comments-wrapper py-4">
            <div className="container">
                {/* Header trang */}
                <div className="d-flex align-items-center justify-content-between flex-wrap gap-2 mb-4 pb-2 border-bottom">
                    <div>
                        <h4 className="fw-bold mb-1 text-dark">
                            <i className="bi bi-chat-square-heart-fill text-success me-2"></i>
                            Sở Thích & Bình Luận Của Tôi
                        </h4>
                        <span className="text-muted small">
                            Theo dõi sở thích thể thao cá nhân và quản lý toàn bộ bình luận của <strong>{user.name}</strong>
                        </span>
                    </div>
                    <div className="d-flex gap-2">
                        <Link to="/profile" className="btn btn-outline-primary btn-sm">
                            <i className="bi bi-person me-1"></i> Trang cá nhân
                        </Link>
                        <Link to="/" className="btn btn-outline-secondary btn-sm">
                            <i className="bi bi-arrow-left me-1"></i> Trang chủ
                        </Link>
                    </div>
                </div>

                {/* Thông báo phản hồi */}
                {feedbackMsg && (
                    <div className={`alert alert-${feedbackMsg.type} alert-dismissible fade show d-flex align-items-center gap-2 mb-4`} role="alert">
                        <i className={`bi ${feedbackMsg.type === 'success' ? 'bi-check-circle-fill' : 'bi-exclamation-triangle-fill'}`}></i>
                        <div className="flex-grow-1 small">{feedbackMsg.text}</div>
                        <button type="button" className="btn-close" onClick={() => setFeedbackMsg(null)} aria-label="Close"></button>
                    </div>
                )}

                <div className="row g-4">
                    {/* Cột trái: Sở thích thể thao & thống kê của người dùng */}
                    <div className="col-12 col-lg-4">
                        <div className="card border-0 shadow-sm p-4 mb-3 user-interests-card">
                            <div className="d-flex align-items-center gap-3 mb-3 pb-3 border-bottom">
                                <img
                                    src={user.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&auto=format&fit=crop&q=80'}
                                    alt={user.name}
                                    className="rounded-circle interest-user-avatar"
                                />
                                <div>
                                    <div className="d-flex align-items-center gap-2">
                                        <h6 className="fw-bold text-dark mb-0">{user.name}</h6>
                                        {user.role === 'admin' && (
                                            <span className="badge bg-danger" style={{ fontSize: '10px' }}>Admin</span>
                                        )}
                                    </div>
                                    <span className="text-muted small">{user.email}</span>
                                </div>
                            </div>

                            {/* Thống kê tương tác nhanh */}
                            <div className="row g-2 mb-3 text-center">
                                <div className="col-6">
                                    <div className="interest-stat-box p-2 rounded">
                                        <div className="fw-bold text-primary fs-5">{myComments.length}</div>
                                        <div className="text-muted" style={{ fontSize: '12px' }}>Bình luận</div>
                                    </div>
                                </div>
                                <div className="col-6">
                                    <div className="interest-stat-box p-2 rounded">
                                        <div className="fw-bold text-danger fs-5">{totalLikes}</div>
                                        <div className="text-muted" style={{ fontSize: '12px' }}>Lượt thích</div>
                                    </div>
                                </div>
                            </div>

                            <div className="mb-3">
                                <div className="small fw-bold text-secondary mb-2">
                                    <i className="bi bi-heart-fill text-danger me-1"></i> Môn thể thao yêu thích
                                </div>
                                <div className="d-flex flex-wrap gap-2">
                                    {user.favoriteSports && user.favoriteSports.length > 0 ? (
                                        user.favoriteSports.map((sport, index) => (
                                            <span key={index} className="badge interest-sport-pill">
                                                {sport}
                                            </span>
                                        ))
                                    ) : (
                                        <span className="text-muted small">Chưa chọn môn thể thao nào</span>
                                    )}
                                </div>
                            </div>

                            <div className="mb-3">
                                <div className="small fw-bold text-secondary mb-1">
                                    <i className="bi bi-trophy-fill text-warning me-1"></i> Đội bóng / CLB yêu thích
                                </div>
                                <div className="fw-semibold text-primary small">
                                    {user.favoriteTeam || 'Chưa cập nhật'}
                                </div>
                            </div>

                            {user.bio && (
                                <div className="mb-3 p-2 rounded bg-light border-start border-4 border-primary small text-secondary fst-italic">
                                    "{user.bio}"
                                </div>
                            )}

                            <Link to="/profile" className="btn btn-outline-primary btn-sm w-100 mt-1">
                                <i className="bi bi-pencil-square me-1"></i> Chỉnh sửa sở thích
                            </Link>
                        </div>
                    </div>

                    {/* Cột phải: Các bình luận của người dùng đăng nhập */}
                    <div className="col-12 col-lg-8">
                        <div className="card border-0 shadow-sm p-4">
                            <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3 pb-2 border-bottom">
                                <h5 className="fw-bold text-dark mb-0 d-flex align-items-center gap-2">
                                    <i className="bi bi-chat-left-text-fill text-primary"></i>
                                    <span>Bình luận của bạn</span>
                                    <span className="badge bg-primary rounded-pill">{myComments.length}</span>
                                </h5>

                                {/* Lọc & sắp xếp */}
                                <div className="d-flex align-items-center gap-2">
                                    <span className="text-muted small d-none d-sm-inline">Sắp xếp:</span>
                                    <select
                                        className="form-select form-select-sm"
                                        value={sortBy}
                                        onChange={(e) => setSortBy(e.target.value as 'newest' | 'popular')}
                                        aria-label="Sắp xếp bình luận"
                                    >
                                        <option value="newest">Mới nhất</option>
                                        <option value="popular">Nhiều lượt thích nhất</option>
                                    </select>
                                </div>
                            </div>

                            {/* Form viết bình luận nhanh */}
                            <form onSubmit={handleAddComment} className="mb-4 p-3 bg-light rounded border">
                                <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-2">
                                    <label htmlFor="quick-comment-input" className="form-label small fw-bold text-dark mb-0">
                                        <i className="bi bi-plus-circle me-1 text-primary"></i>Viết bình luận mới
                                    </label>
                                    <select
                                        className="form-select form-select-sm w-auto"
                                        value={selectedTopic}
                                        onChange={(e) => setSelectedTopic(e.target.value)}
                                        aria-label="Chọn chủ đề bình luận"
                                    >
                                        {TOPIC_OPTIONS.map((topic) => (
                                            <option key={topic} value={topic}>{topic}</option>
                                        ))}
                                    </select>
                                </div>
                                <textarea
                                    id="quick-comment-input"
                                    rows={2}
                                    className="form-control mb-2"
                                    placeholder="Chia sẻ cảm nghĩ của bạn về trận đấu hoặc tin tức thể thao..."
                                    value={newCommentText}
                                    onChange={(e) => setNewCommentText(e.target.value)}
                                    maxLength={500}
                                />
                                <div className="d-flex justify-content-between align-items-center">
                                    <span className="text-muted small">{newCommentText.length}/500 ký tự</span>
                                    <button
                                        type="submit"
                                        className="btn btn-primary btn-sm px-3"
                                        disabled={!newCommentText.trim()}
                                    >
                                        <i className="bi bi-send-fill me-1"></i>Đăng bình luận
                                    </button>
                                </div>
                            </form>

                            {/* Thanh tìm kiếm trong bình luận của bạn */}
                            {myComments.length > 0 && (
                                <div className="input-group input-group-sm mb-3">
                                    <span className="input-group-text bg-white text-muted">
                                        <i className="bi bi-search"></i>
                                    </span>
                                    <input
                                        type="text"
                                        className="form-control"
                                        placeholder="Tìm kiếm theo nội dung hoặc chủ đề bình luận..."
                                        value={searchQuery}
                                        onChange={(e) => setSearchQuery(e.target.value)}
                                    />
                                    {searchQuery && (
                                        <button
                                            type="button"
                                            className="btn btn-outline-secondary"
                                            onClick={() => setSearchQuery('')}
                                            title="Xóa tìm kiếm"
                                        >
                                            <i className="bi bi-x-lg"></i>
                                        </button>
                                    )}
                                </div>
                            )}

                            {/* Danh sách hiển thị bình luận */}
                            {filteredComments.length === 0 ? (
                                <div className="text-center py-5 text-muted">
                                    <i className="bi bi-chat-dots display-4 d-block mb-2 text-secondary opacity-50"></i>
                                    <p className="mb-2">
                                        {myComments.length === 0
                                            ? 'Bạn chưa có bình luận nào.'
                                            : 'Không tìm thấy bình luận nào khớp với từ khóa.'}
                                    </p>
                                    {searchQuery ? (
                                        <button
                                            type="button"
                                            className="btn btn-outline-secondary btn-sm"
                                            onClick={() => setSearchQuery('')}
                                        >
                                            Xóa bộ lọc tìm kiếm
                                        </button>
                                    ) : (
                                        <Link to="/live-scores" className="btn btn-outline-primary btn-sm">
                                            Đến trang Tỉ số & Thảo luận
                                        </Link>
                                    )}
                                </div>
                            ) : (
                                <div className="d-flex flex-column gap-3">
                                    {filteredComments.map(cmt => {
                                        const isEditingThis = editingId === cmt.id && editingOwnerId === user.id;

                                        return (
                                            <div key={cmt.id} className="my-comment-card p-3 rounded border bg-white">
                                                <div className="d-flex justify-content-between align-items-start gap-2 mb-2">
                                                    <div className="d-flex align-items-center gap-2">
                                                        <img
                                                            src={user.avatar || cmt.authorAvatar}
                                                            alt={user.name}
                                                            className="rounded-circle my-comment-avatar"
                                                        />
                                                        <div>
                                                            <div className="d-flex align-items-center gap-2 flex-wrap">
                                                                <span className="fw-bold text-dark small">{user.name}</span>
                                                                <span className="badge comment-topic-badge">
                                                                    <i className="bi bi-tag-fill me-1"></i>
                                                                    {cmt.topic || 'Diễn đàn Thể Thao 247'}
                                                                </span>
                                                            </div>
                                                            <div className="text-muted d-flex align-items-center gap-2" style={{ fontSize: '12px' }}>
                                                                <span><i className="bi bi-clock me-1"></i>{cmt.createdAt}</span>
                                                                {cmt.isEdited && (
                                                                    <span className="fst-italic text-secondary">(Đã chỉnh sửa)</span>
                                                                )}
                                                            </div>
                                                        </div>
                                                    </div>

                                                    {!isEditingThis && (
                                                        <div className="d-flex gap-1">
                                                            <button
                                                                type="button"
                                                                className="btn btn-outline-primary btn-sm py-0 px-2"
                                                                onClick={() => handleStartEdit(cmt)}
                                                                title="Chỉnh sửa bình luận"
                                                            >
                                                                <i className="bi bi-pencil me-1"></i>Sửa
                                                            </button>
                                                            <button
                                                                type="button"
                                                                className="btn btn-outline-danger btn-sm py-0 px-2"
                                                                onClick={() => handleDeleteComment(cmt.id)}
                                                                title="Xóa bình luận"
                                                            >
                                                                <i className="bi bi-trash me-1"></i>Xóa
                                                            </button>
                                                        </div>
                                                    )}
                                                </div>

                                                {isEditingThis ? (
                                                    <div className="my-2">
                                                        <textarea
                                                            rows={3}
                                                            className="form-control form-control-sm mb-2"
                                                            value={editingText}
                                                            onChange={(e) => setEditingText(e.target.value)}
                                                            maxLength={500}
                                                        />
                                                        <div className="d-flex justify-content-end gap-2">
                                                            <button
                                                                type="button"
                                                                className="btn btn-light btn-sm border"
                                                                onClick={() => setEditingId(null)}
                                                            >
                                                                Hủy
                                                            </button>
                                                            <button
                                                                type="button"
                                                                className="btn btn-primary btn-sm"
                                                                onClick={() => handleSaveEdit(cmt.id)}
                                                                disabled={editingText.trim().length < 3}
                                                            >
                                                                <i className="bi bi-check2 me-1"></i>Lưu
                                                            </button>
                                                        </div>
                                                    </div>
                                                ) : (
                                                    <p className="text-secondary mb-2 my-comment-content">{cmt.content}</p>
                                                )}

                                                <div className="d-flex align-items-center justify-content-between pt-2 border-top small text-muted">
                                                    <span>
                                                        <i className="bi bi-heart-fill text-danger me-1"></i>
                                                        {cmt.likes} lượt thích
                                                    </span>
                                                    <Link to="/live-scores" className="text-decoration-none text-primary fw-semibold">
                                                        Xem thảo luận <i className="bi bi-arrow-right"></i>
                                                    </Link>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
