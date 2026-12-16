import { defineConfig } from 'vitepress'

const repo = process.env.GITHUB_REPOSITORY?.split('/')[1]
const base = process.env.BASE ?? (repo && !repo.endsWith('.github.io') ? `/${repo}/` : '/')

const chapters = [["/01-mo-dau", "Mở đầu"], ["/02-preface", "Preface"], ["/03-part-i-nen-tang-cua-he-thong-du-lieu", "PART I — Nền tảng của hệ thống dữ liệu"], ["/04-chapter-1-ung-dung-dang-tin-cay-co-the-mo-rong-va-bao-tri", "CHAPTER 1 — Ứng dụng đáng tin cậy, có thể mở rộng và bảo trì"], ["/05-chapter-2-mo-hinh-du-lieu-va-ngon-ngu-truy-van", "CHAPTER 2 — Mô hình dữ liệu và ngôn ngữ truy vấn"], ["/06-chapter-3-luu-tru-va-truy-xuat", "CHAPTER 3 Lưu trữ và truy xuất"], ["/07-chapter-4-ma-hoa-va-tien-hoa", "CHAPTER 4 Mã hóa và tiến hóa"], ["/08-part-ii-du-lieu-duoc-phan-phoi", "PART II — Dữ liệu được phân phối"], ["/09-chapter-5-replication", "CHAPTER 5 Replication"], ["/10-chapter-6-partitioning", "CHAPTER 6 Partitioning"], ["/11-chapter-7-transactions", "CHAPTER 7 Transactions"], ["/12-chapter-8-rac-roi-voi-he-thong-phan-tan", "CHAPTER 8 Rắc rối với hệ thống phân tán"], ["/13-chapter-9-su-nhat-quan-va-dong-thuan", "CHAPTER 9 — Sự nhất quán và đồng thuận"], ["/14-part-iii-derived-data", "PART III Derived Data"], ["/15-chapter-10-batch-processing", "CHAPTER 10 Batch Processing"], ["/16-chapter-11-xu-ly-luong", "CHAPTER 11 Xử lý luồng"], ["/17-chapter-12-tuong-lai-cua-he-thong-du-lieu", "CHAPTER 12 — Tương lai của hệ thống dữ liệu"], ["/18-glossary", "Glossary"]]

export default defineConfig({
  lang: "vi-VN",
  base,
  title: "Thiết kế ứng dụng dữ liệu lớn",
  description: "Thiết kế ứng dụng dữ liệu lớn — Martin Kleppmann",
  cleanUrls: true,
  ignoreDeadLinks: true,
  head: [['link', { rel: 'icon', href: `${base}favicon.svg`, type: 'image/svg+xml' }]],
  markdown: { theme: { light: 'github-light', dark: 'github-dark' } },
  themeConfig: {
    logo: '/favicon.svg',
    nav: [{ text: 'Trang chủ', link: '/' }, { text: 'Đọc sách', link: '/01-mo-dau' }],
    sidebar: [{ text: 'Nội dung', items: chapters.map(([link, text]) => ({ text, link })) }],
    outline: { level: [2, 3], label: 'Trong chương này' },
    search: { provider: 'local' },
    docFooter: { prev: 'Chương trước', next: 'Chương sau' },
    footer: { message: "Tác giả: Martin Kleppmann.", copyright: 'Dựng bằng book2web + VitePress.' }
  }
})
