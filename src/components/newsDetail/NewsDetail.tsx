import { Link } from 'react-router-dom';
import { useState } from 'react';
import './NewsDetail.css';
import NewsComment from "../newsComment/NewsComment.tsx";
import type { NewsType } from "../../data/news.ts";
import {FALLBACK_NEWS_IMAGE} from "../../service/rssService.ts";

interface NewsDetailProps {
    news?: NewsType;
}

export default function NewsDetail({ news }: NewsDetailProps) {
    //cỡ chữ mặc định là 16px
    const [fontSize, setFontSize] = useState<'small' | 'normal' | 'large'>('normal');

    //tăng giảm size chữ (14px đến 22px)
    const handleDecreaseFont = () =>
        setFontSize((prev) => (prev === 'large' ? 'normal' : 'small'));
    const handleIncreaseFont = () =>
        setFontSize((prev) => (prev === 'small' ? 'normal' : 'large'));

    if (!news) return null;

    //link bài viết gốc
    const originalUrl = news.sourceUrl || `https://thethao247.vn/${news.id}.html`;

    return (
        <article className="news-detail-container">
            <div className="news-breadcrumb">
                <Link to="/">Trang chủ</Link>
                <span className="separator">&gt;</span>
                <Link to="#">{news.category}</Link>
            </div>
            {/* tiêu đề */}
            <h1 className="news-title">
                {news.title}
            </h1>

            {/* thông tin tác giả*/}
            <div className="news-meta-bar">
                {/* tác giả */}
                <div className="news-author-info">
                    <img src="https://via.placeholder.com/38" alt={news.author} className="author-avatar"
                         onError={(e) => {
                             e.currentTarget.onerror = null; // ngắt nếu ảnh dự phòng lỗi
                             e.currentTarget.src = FALLBACK_NEWS_IMAGE;
                         }}/>
                    <div>
                        {news.author && <span className="author-name">{news.author}</span>}
                        {news.author && <i className="bi bi-check-circle-fill author-tick ms-1"></i>}
                        <span className="publish-time ms-2">{news.createdAt}</span>
                    </div>
                </div>

                {/* nút chia sẻ + tăng giảm cỡ chữ */}
                <div className="news-actions">
                    <Link to="#" className="btn-action-icon" title="Twitter"><i className="bi bi-twitter"></i></Link>
                    <Link to="#" className="btn-action-icon" title="Facebook"><i className="bi bi-facebook"></i></Link>
                    <Link to="#" className="btn-action-icon" title="Zalo"><b>Z</b></Link>
                    <Link to="#" className="btn-action-icon" title="In bài viết"><i className="bi bi-printer"></i></Link>
                    <button
                        type="button"
                        className="btn-font-size ms-1"
                        onClick={handleDecreaseFont}
                        title="Giảm cỡ chữ"
                    >
                        A<sup>-</sup>
                    </button>
                    <button
                        type="button"
                        className="btn-font-size"
                        onClick={handleIncreaseFont}
                        title="Tăng cỡ chữ"
                    >
                        A<sup>+</sup>
                    </button>
                </div>
            </div>

            {/* đoạn sapo */}
            <div className={`news-sapo font-${fontSize}`}>
                {news.summary || news.description}
            </div>

            {/* nội dung chi tiết */}
            <div className={`news-content font-${fontSize}`}>
                <figure>
                    <img
                        src={news.imageUrl}
                        alt={news.title}
                    />
                    <figcaption>{news.title}</figcaption>
                </figure>

                <p>{news.content || news.description}</p>

                {/* dẫn sang trang bai viet thethao247 */}
                <div className="news-source-wrapper">
                    <a
                        href={originalUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-read-original"
                    >
                        Đọc bài viết gốc tại Thể Thao 247 <i className="bi bi-box-arrow-up-right"></i>
                    </a>
                </div>
            </div>

            {/* thẻ tag bài viết */}
            <div className="news-tags">
                <span className="tag-label">Chủ đề:</span>
                <Link to="#" className="tag-item">{news.category}</Link>
            </div>
            <NewsComment articleId={news.id} articleTitle={news.title} />
        </article>
    );
}