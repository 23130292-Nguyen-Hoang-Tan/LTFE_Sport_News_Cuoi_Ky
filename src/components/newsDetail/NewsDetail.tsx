import { Link } from 'react-router-dom';
import { useState, useEffect } from 'react';
import './NewsDetail.css';
import NewsComment from "../newsComment/NewsComment.tsx";
import type { NewsType } from "../../data/news.ts";
import {FALLBACK_NEWS_IMAGE, fetchArticleContent} from "../../service/rssService.ts";

interface NewsDetailProps {
    news?: NewsType;
}

export default function NewsDetail({ news }: NewsDetailProps) {
    const [fullHtml, setFullHtml] = useState<string>('');
    const [loading, setLoading] = useState<boolean>(false);

    useEffect(() => {
        const targetUrl =
            news?.sourceUrl ||
            (news?.id ? `https://thethao247.vn/${news.id}.html` : '');

        let isMounted = true;

        const loadArticle = async () => {
            if (!targetUrl) {
                setFullHtml('');
                return;
            }

            setLoading(true);
            setFullHtml('');

            const html = await fetchArticleContent(targetUrl);
            if (isMounted) {
                setFullHtml(html);
                setLoading(false);
            }
        };

        loadArticle();

        return () => {
            isMounted = false;
        };
    }, [news?.id, news?.sourceUrl]);

    if (!news) return null;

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
                        <span className="author-name">{news.author}</span>
                        <i className="bi bi-check-circle-fill author-tick ms-1"></i>
                        <span className="publish-time ms-2">{news.createdAt}</span>
                    </div>
                </div>

                {/* nút chia sẻ + tăng giảm cỡ chữ */}
                <div className="news-actions">
                    <Link to="#" className="btn-action-icon" title="Twitter"><i className="bi bi-twitter"></i></Link>
                    <Link to="#" className="btn-action-icon" title="Facebook"><i className="bi bi-facebook"></i></Link>
                    <Link to="#" className="btn-action-icon" title="Zalo"><b>Z</b></Link>
                    <Link to="#" className="btn-action-icon" title="In bài viết"><i className="bi bi-printer"></i></Link>
                    <button className="btn-font-size ms-1">A</button>
                    <button className="btn-font-size">A<sup>+</sup></button>
                </div>
            </div>

            {/* đoạn sapo */}
            <div className="news-sapo">
                {news.summary || news.description}
            </div>

            {/* nội dung chi tiết */}
            <div className="news-content">
                {loading ? (
                    <p>Đang tải nội dung chi tiết bài viết...</p>
                ) : fullHtml ? (
                    <div dangerouslySetInnerHTML={{ __html: fullHtml }} />
                ) : (
                    <>
                        <figure>
                            <img
                                src={news.imageUrl}
                                alt={news.title}
                            />
                            <figcaption>{news.title}</figcaption>
                        </figure>

                        <p>{news.content || news.description}</p>
                    </>
                )}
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