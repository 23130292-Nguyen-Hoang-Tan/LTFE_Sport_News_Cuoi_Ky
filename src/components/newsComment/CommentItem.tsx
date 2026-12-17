import type { Comment } from '../../types/comment';
import './CommentItem.css';

interface CommentItemProps {
    comment: Comment;
}

export default function CommentItem({ comment }: CommentItemProps) {
    const firstLetter = comment.authorName.charAt(0).toUpperCase();

    return (
        <div className="comment-item mb-2 text-start">
            <div className="d-flex gap-2">
                {/* avatar */}
                <div className="flex-shrink-0">
                    {comment.authorAvatar ? (
                        <img
                            src={comment.authorAvatar}
                            alt={comment.authorName}
                            className="rounded-circle"
                            width="36"
                            height="36"
                            style={{ objectFit: 'cover' }}
                        />
                    ) : (
                        <div className="avatar-placeholder">
                            {firstLetter}
                        </div>
                    )}
                </div>

                {/* nội dung */}
                <div className="flex-grow-1">
                    <div className="comment-bubble">
                        <span className="fw-bold comment-author d-block mb-1">{comment.authorName}</span>
                        <div className="comment-text">{comment.content}</div>
                    </div>
                    <div className="small text-muted ms-2 mt-1">{comment.createdAt}</div>
                </div>
            </div>
        </div>
    );
}