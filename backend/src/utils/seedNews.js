const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '..', '.env') });
const mongoose = require('mongoose');
const News = require('../models/News');

async function main() {
  const mongo = process.env.MONGO_URI;
  if (!mongo) throw new Error('MONGO_URI not set');
  await mongoose.connect(mongo);
  console.log('Connected to MongoDB');

  const samples = [
    {
      title: 'Khai mạc Hội nghị Khoa học Quốc tế 2025',
      summary: 'Khai mạc long trọng với hơn 500 nhà khoa học tham dự.',
      content: 'Hội nghị Khoa học Quốc tế 2025 chính thức khai mạc...\nNhiều công trình nghiên cứu xuất sắc sẽ được trình bày.',
      status: 'published',
      publishedAt: new Date(Date.now() - 7 * 864e5),
      authorName: 'Ban Tổ Chức',
      cover: 'https://images.unsplash.com/photo-1551836022-d5d88e9218df?w=1200&q=80&auto=format&fit=crop',
    },
    {
      title: 'Thông báo gia hạn hạn nộp bài',
      summary: 'Gia hạn hạn nộp bài đến 15/10/2025 cho tác giả.',
      content: 'Ban tổ chức thông báo gia hạn hạn nộp bài...\nVui lòng cập nhật lộ trình nghiên cứu của bạn.',
      status: 'published',
      publishedAt: new Date(Date.now() - 4 * 864e5),
      authorName: 'Ban Thư Ký',
      cover: 'https://images.unsplash.com/photo-1512758017271-d7b84c2113f1?w=1200&q=80&auto=format&fit=crop',
    },
    {
      title: 'Danh sách diễn giả chính',
      summary: 'Công bố danh sách diễn giả chính từ các đại học hàng đầu.',
      content: 'Hội nghị hân hạnh giới thiệu danh sách diễn giả chính...\nMời bạn theo dõi website để cập nhật.',
      status: 'draft',
      authorName: 'Ban Biên Tập',
    },
  ];

  await News.deleteMany({ title: { $in: samples.map(s => s.title) } });
  const created = await News.insertMany(samples);
  console.log(`Seeded ${created.length} news items.`);
  await mongoose.disconnect();
}

main().catch((e) => { console.error(e); process.exit(1); });

