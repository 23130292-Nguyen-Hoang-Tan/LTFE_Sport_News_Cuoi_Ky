import type { NewsType } from '../data/news';


// map danh mục với link rss
const CATEGORY_RSS_MAP: Record<string, string> = {
    'Bóng đá': '/tt247/bong-da.rss',
    'Bóng rổ': '/tt247/bong-ro-c43.rss',
    'Quần vợt': '/tt247/quan-vot-tennis-c4.rss',
    'Cầu lông': '/tt247/cau-long-c44.rss',
    'Võ thuật': '/tt247/vo-thuat-c228.rss',
    'Bóng chuyền': '/tt247/bong-chuyen-c45.rss',
    'Pickleball': '/tt247/pickleball-c342.rss',
    'Esports': '/tt247/esports-c180.rss',
};


// parse 1 link rss
async function parseRssFromUrl(rssUrl: string, categoryName: string): Promise<NewsType[]> {
    try {
        const res = await fetch(rssUrl);
        if (!res.ok) return [];


        const xmlText = await res.text();
        const doc = new DOMParser().parseFromString(xmlText, 'text/xml');
        const items = Array.from(doc.querySelectorAll('item'));


        if (items.length === 0) return [];


        return items.map((item: Element, index: number) => {
            const title = item.querySelector('title')?.textContent?.trim() || '';
            const rawDescription = item.querySelector('description')?.textContent || '';
            const guid = item.querySelector('guid')?.textContent?.trim() || '';
            const pubDate = item.querySelector('pubDate')?.textContent?.trim() || '';
            const author = item.querySelector('creator')?.textContent?.trim() || 'Thể Thao 247';


            const imgRegex = /<img[^>]+src="([^">]+)"/;
            const match = rawDescription ? rawDescription.match(imgRegex) : null;
            const rawImage = match ? match[1] : 'https://via.placeholder.com/400x250';
            const extractedImage = rawImage.replace(/\/resize_\d+x\d+\//, '/');


            const cleanText = rawDescription
                ? rawDescription.replace(/<[^>]*>?/gm, '').trim()
                : '';


            const slug = guid
                ? guid.replace('https://thethao247.vn/', '').replace('.html', '').replace(/\//g, '-')
                : String(index + 1);


            return {
                id: slug,
                title,
                description: cleanText,
                summary: cleanText,
                content: cleanText,
                imageUrl: extractedImage,
                category: categoryName,
                createdAt: pubDate,
                author: author || 'Thể Thao 247',
                viewsCount: (index + 1) * 123 + 450,
                commentsCount: (index % 7) + 2,
            };
        });
    } catch (error) {
        console.error(`Lỗi fetch rss (${rssUrl}):`, error);
        return [];
    }
}


// lấy tin cho trang chủ
export async function fetchData(): Promise<NewsType[]> {
    return parseRssFromUrl('/tt247/trang-chu.rss', 'Trang chủ');
}


// lấy tin theo danh mục
export async function fetchDataByCategory(category: string): Promise<NewsType[]> {
    const rssUrl = CATEGORY_RSS_MAP[category] || '/tt247/trang-chu.rss';
    return parseRssFromUrl(rssUrl, category);
}


// lấy toàn bộ tin
export async function fetchAllData(): Promise<NewsType[]> {
    const urls = [
        ...Object.entries(CATEGORY_RSS_MAP).map(([cat, url]) => ({
            url,
            cat,
        })),
        { url: '/tt247/trang-chu.rss', cat: 'Trang chủ' },
    ];


    const results = await Promise.all(
        urls.map((item) => parseRssFromUrl(item.url, item.cat))
    );


    const merged = results.flat();
    const uniqueMap = new Map<string, NewsType>();
    merged.forEach((item) => {
        const key = String(item.id);
        if (!uniqueMap.has(key)) {
            uniqueMap.set(key, item);
        }
    });


    return Array.from(uniqueMap.values());
}

