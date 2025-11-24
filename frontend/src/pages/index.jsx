import React, { useEffect, useState } from "react";
import {
  Calendar,
  Users,
  FileText,
  Award,
  Clock,
  MapPin,
  Star,
  ChevronRight,
  User as UserIcon,
} from "lucide-react";
import DefaultLayout from "@/components/layout/defaultLayout";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import Slider from "@/components/slider";
import { api, API_BASE } from "@/lib/api";

const HomePage = () => {
  const [activeTab, setActiveTab] = useState("overview");
  const [meta, setMeta] = useState(null);
  const [deadlineText, setDeadlineText] = useState("");
  const [statsCards, setStatsCards] = useState([]);
  const [userStats, setUserStats] = useState(null);
  const [homeNews, setHomeNews] = useState([]);

  const defaultSpeakers = [];

  const reasons = [
    {
      title: "Kết nối cộng đồng nghiên cứu",
      desc: "Gặp gỡ các nhà khoa học, nghiên cứu sinh và chuyên gia trong cùng lĩnh vực để mở rộng mạng lưới hợp tác.",
    },
    {
      title: "Cập nhật xu hướng mới",
      desc: "Lắng nghe các báo cáo và bài trình bày về những hướng nghiên cứu và ứng dụng mới nhất.",
    },
    {
      title: "Cơ hội công bố & phản biện",
      desc: "Trình bày kết quả nghiên cứu, nhận góp ý từ hội đồng phản biện và cộng đồng học thuật.",
    },
    {
      title: "Workshop & phiên chuyên đề",
      desc: "Tham gia các phiên toàn thể, phiên song song và workshop chuyên sâu theo chủ đề.",
    },
  ];

  const faqs = [
    {
      q: "Hội nghị dành cho những đối tượng nào?",
      a: "Hội nghị mở cho giảng viên, nhà nghiên cứu, học viên, sinh viên và các chuyên gia trong lĩnh vực liên quan.",
    },
    {
      q: "Bài báo trình bày bằng ngôn ngữ nào?",
      a: "Thông thường chấp nhận tiếng Việt hoặc tiếng Anh; chi tiết yêu cầu được nêu trong mục Hướng dẫn gửi bài.",
    },
    {
      q: "Có cấp giấy chứng nhận tham dự không?",
      a: "Ban tổ chức cấp giấy chứng nhận tham dự và/hoặc trình bày báo cáo cho người tham gia đủ điều kiện.",
    },
    {
      q: "Lịch trình chi tiết được công bố khi nào?",
      a: "Lịch trình sẽ được công bố sau khi hoàn tất phản biện và xếp lịch, bạn có thể theo dõi ở mục Lịch trình.",
    },
  ];

  useEffect(() => {
    (async () => {
      try {
        const [m, stats] = await Promise.all([
          api.publicMeta(),
          api.publicStats(),
        ]);
        const usersByRole = stats?.usersByRole || null;
        const papersByStatus = stats?.papersByStatus || null;

        setMeta(m || null);
        setUserStats(usersByRole);

        const ds = m?.deadlineSubmit ? new Date(m.deadlineSubmit) : null;
        if (ds && !isNaN(ds)) {
          setDeadlineText(ds.toLocaleDateString("vi-VN"));
        } else {
          setDeadlineText("Đang cập nhật");
        }

        const totalPapers = Object.values(papersByStatus || {}).reduce(
          (sum, v) => sum + (v || 0),
          0
        );
        const authors = (usersByRole && usersByRole.author) || 0;
        const reviewers = (usersByRole && usersByRole.reviewer) || 0;

        let daysLeft = "";
        if (ds && !isNaN(ds)) {
          const diffMs = ds.getTime() - Date.now();
          const diffDays = Math.ceil(diffMs / (1000 * 60 * 60 * 24));
          daysLeft = diffDays > 0 ? String(diffDays) : "0";
        }

        setStatsCards([
          {
            label: "Bài báo đã nhận",
            value: totalPapers.toLocaleString("vi-VN"),
            icon: FileText,
            color: "bg-puerto-rico-500",
          },
          {
            label: "Tác giả tham gia",
            value: authors.toLocaleString("vi-VN"),
            icon: Users,
            color: "bg-green-500",
          },
          {
            label: "Phản biện viên",
            value: reviewers.toLocaleString("vi-VN"),
            icon: Star,
            color: "bg-purple-500",
          },
          {
            label: "Ngày còn lại",
            value: daysLeft || "0",
            icon: Clock,
            color: "bg-red-500",
          },
        ]);
      } catch {
        setDeadlineText("Đang cập nhật");
        setStatsCards([]);
      }
    })();
  }, []);

  useEffect(() => {
    (async () => {
      try {
        const list = await api.newsList();
        const items = Array.isArray(list) ? list : [];
        setHomeNews(items.slice(0, 3));
      } catch {
        setHomeNews([]);
      }
    })();
  }, []);

  const rawTimeline = [
    {
      key: "deadlineSubmit",
      rawDate: meta?.deadlineSubmit || null,
      title: "Hạn cuối nộp bài",
    },
    {
      key: "deadlineReview",
      rawDate: meta?.deadlineReview || null,
      title: "Thời hạn phản biện",
    },
    {
      key: "deadlineNotification",
      rawDate: meta?.deadlineNotification || null,
      title: "Thông báo kết quả phản biện",
    },
    {
      key: "deadlineRevision",
      rawDate: meta?.deadlineRevision || null,
      title: "Hạn nộp bản sửa (camera-ready)",
    },
    {
      key: "deadlineRegistration",
      rawDate: meta?.deadlineRegistration || null,
      title: "Hạn đăng ký tham dự",
    },
    {
      key: "conferenceStartDate",
      rawDate: meta?.conferenceStartDate || meta?.date || null,
      title: "Khai mạc hội nghị",
    },
    {
      key: "conferenceEndDate",
      rawDate: meta?.conferenceEndDate || null,
      title: "Bế mạc hội nghị",
    },
  ];

  const timeline = rawTimeline
    .map((item) => {
      const d = item.rawDate ? new Date(item.rawDate) : null;
      const dateObj = d && !isNaN(d) ? d : null;
      return { ...item, dateObj };
    })
    .filter((item) => item.dateObj)
    .sort((a, b) => {
      if (!a.dateObj && !b.dateObj) return 0;
      if (!a.dateObj) return 1;
      if (!b.dateObj) return -1;
      return a.dateObj - b.dateObj;
    })
    .map((item) => {
      let status = "upcoming";
      if (item.dateObj) {
        const today = new Date();
        const diffMs = item.dateObj.getTime() - today.getTime();
        const diffDays = Math.ceil(diffMs / (1000 * 60 * 60 * 24));
        if (diffDays < 0) status = "completed";
        else if (diffDays <= 7) status = "active";
      }
      return {
        title: item.title,
        status,
        date: item.dateObj
          ? item.dateObj.toLocaleDateString("vi-VN")
          : "Đang cập nhật",
      };
    });

  const totalAttendees = (() => {
    if (!userStats) return 0;
    const u = userStats;
    return (
      (u.author || 0) +
      (u.reviewer || 0) +
      (u.secretary || 0) +
      (u.organizer || 0) +
      (u.admin || 0)
    );
  })();

  const brochureHref = meta?.brochureUrl
    ? (/^https?:\/\//i.test(meta.brochureUrl)
        ? meta.brochureUrl
        : `${API_BASE}${meta.brochureUrl}`)
    : null;

  const speakers = Array.isArray(meta?.speakers) ? meta.speakers : defaultSpeakers;

  return (
    <DefaultLayout>
      <div className="min-h-screen bg-gradient-to-br from-puerto-rico-50 via-white to-purple-50">
        {/* Hero Section */}
        <section className="relative py-20 overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-r from-puerto-rico-600/10 to-purple-600/10"></div>
          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <div className="inline-flex items-center bg-puerto-rico-100 text-puerto-rico-800 text-sm font-medium px-4 py-2 rounded-full mb-6">
              Hạn nộp bài: {deadlineText}
            </div>

            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-gray-900 mb-6 leading-snug max-w-5xl mx-auto">
              <span className="block">
                {meta?.conferenceName || "Hội Nghị Khoa Học"}
              </span>
              <span className="mt-2 block text-3xl md:text-4xl lg:text-5xl text-transparent bg-clip-text bg-gradient-to-r from-puerto-rico-600 to-purple-600">
                {meta?.theme || "Quốc Tế 2025"}
              </span>
            </h1>

            <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
              {meta?.description ||
                "Nền tảng kết nối các nhà nghiên cứu, chia sẻ kiến thức và thúc đẩy sự đổi mới trong cộng đồng khoa học."}
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-12">
              <Button asChild size="lg" className="px-8 bg-puerto-rico-600 hover:bg-puerto-rico-700">
                <Link to="/register">Đăng ký tham dự</Link>
              </Button>
              <Button asChild variant="outline" size="lg" className="px-8 border-puerto-rico-600 text-puerto-rico-700 hover:bg-puerto-rico-50">
                <Link to="/submit-guide">Hướng dẫn gửi bài</Link>
              </Button>
            </div>

            {/* Quick Info */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-center">
              <div className="flex items-center justify-center space-x-3">
                <Calendar className="w-6 h-6 text-puerto-rico-600" />
                <span className="text-gray-700 font-medium">
                  Ngày diễn ra:{" "}
                  {meta?.date
                    ? new Date(meta.date).toLocaleDateString("vi-VN")
                    : "Đang cập nhật"}
                </span>
              </div>
              <div className="flex items-center justify-center space-x-3">
                <MapPin className="w-6 h-6 text-puerto-rico-600" />
                <span className="text-gray-700 font-medium">
                  {meta?.location || "Đang cập nhật"}
                </span>
              </div>
              <div className="flex items-center justify-center space-x-3">
                <Users className="w-6 h-6 text-puerto-rico-600" />
                <span className="text-gray-700 font-medium">
                  {totalAttendees
                    ? `${totalAttendees.toLocaleString("vi-VN")} người đã tham gia`
                    : "Đang cập nhật"}
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* Stats Section */}
        <section className="py-16 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
              {statsCards.map((stat, index) => (
                <div key={index} className="relative group">
                  <div className="absolute inset-0 bg-gradient-to-r from-puerto-rico-600 to-purple-600 rounded-2xl opacity-0 group-hover:opacity-10 transition-opacity duration-300"></div>
                  <div className="relative bg-white rounded-2xl p-6 border border-gray-100 shadow-sm hover:shadow-lg transition-shadow duration-300">
                    <div className="flex items-center justify-between mb-4">
                      <div
                        className={`w-12 h-12 rounded-xl ${stat.color} flex items-center justify-center text-white`}
                      >
                        <stat.icon className="w-6 h-6" />
                      </div>
                      <ChevronRight className="w-5 h-5 text-gray-400 group-hover:text-puerto-rico-600 transition-colors" />
                    </div>
                    <h3 className="text-3xl font-bold text-gray-900 mb-2">
                      {stat.value}
                    </h3>
                    <p className="text-gray-600 font-medium">{stat.label}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Slider Section (above Timeline) */}
        <section className="py-8">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <Slider height="h-56 sm:h-72 md:h-96" useNews max={5} />
          </div>
        </section>

        {/* Timeline Section */}
        <section className="py-16 bg-gray-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold text-gray-900 mb-4">
                Lịch trình quan trọng
              </h2>
              <p className="text-gray-600 max-w-2xl mx-auto">
                Theo dõi các mốc thời gian quan trọng để không bỏ lỡ cơ hội tham
                gia hội nghị
              </p>
            </div>

            <div className="relative">
              <div className="absolute left-1/2 transform -translate-x-px h-full w-0.5 bg-gray-300"></div>
              <div className="space-y-12">
                {timeline.map((item, index) => (
                  <div key={index} className="relative flex items-center">
                    <div className="flex-1 text-right pr-8">
                      {index % 2 === 0 && (
                        <div>
                          <h3 className="text-lg font-semibold text-gray-900">
                            {item.title}
                          </h3>
                          <p className="text-gray-600">{item.date}</p>
                        </div>
                      )}
                    </div>

                    <div
                      className={`relative z-10 w-4 h-4 rounded-full border-4 ${
                        item.status === "completed"
                          ? "bg-green-500 border-green-200"
                          : item.status === "active"
                          ? "bg-puerto-rico-500 border-puerto-rico-200"
                          : "bg-gray-300 border-gray-200"
                      }`}
                    ></div>

                    <div className="flex-1 pl-8">
                      {index % 2 === 1 && (
                        <div>
                          <h3 className="text-lg font-semibold text-gray-900">
                            {item.title}
                          </h3>
                          <p className="text-gray-600">{item.date}</p>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Speakers Section */}
        {speakers && speakers.length > 0 && (
          <section className="py-16 bg-white">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="text-center mb-12">
                <h2 className="text-3xl font-bold text-gray-900 mb-4">
                  Diễn giả chính
                </h2>
                <p className="text-gray-600 max-w-2xl mx-auto">
                  Gặp gỡ các chuyên gia hàng đầu sẽ chia sẻ những nghiên cứu tiên
                  phong
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {speakers.map((speaker, index) => (
                  <div key={index} className="text-center group">
                    <div className="relative mb-6">
                      <div className="w-32 h-32 mx-auto rounded-full bg-gradient-to-br from-puerto-rico-100 to-purple-100 flex items-center justify-center group-hover:shadow-lg transition-shadow duration-300">
                        <UserIcon className="w-10 h-10 text-puerto-rico-600" />
                      </div>
                    </div>
                    <h3 className="text-xl font-semibold text-gray-900 mb-2">
                      {speaker.name}
                    </h3>
                    <p className="text-puerto-rico-600 font-medium mb-1">
                      {speaker.title}
                    </p>
                    {speaker.org && (
                      <p className="text-gray-500 text-sm mb-1">{speaker.org}</p>
                    )}
                    {speaker.topic && (
                      <p className="text-gray-600 text-sm">{speaker.topic}</p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* Why Attend Section */}
        <section className="py-16 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold text-gray-900 mb-4">
                Lý do nên tham dự
              </h2>
              <p className="text-gray-600 max-w-2xl mx-auto">
                Hội nghị không chỉ là nơi trình bày kết quả nghiên cứu mà còn là dịp kết nối, học hỏi và hợp tác lâu dài.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {reasons.map((item) => (
                <div
                  key={item.title}
                  className="bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-lg transition p-6 flex flex-col"
                >
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">
                    {item.title}
                  </h3>
                  <p className="text-gray-600 text-sm flex-1">
                    {item.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* News Section */}
        <section className="py-16 bg-gray-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center mb-12">
              <div>
                <h2 className="text-3xl font-bold text-gray-900 mb-4">
                  Tin tức & Thông báo
                </h2>
                <p className="text-gray-600">
                  Cập nhật thông tin mới nhất về hội nghị
                </p>
              </div>
              <Link to="/news" className="text-puerto-rico-600 hover:text-puerto-rico-700 font-medium flex items-center">
                Xem tất cả <ChevronRight className="ml-1 w-4 h-4" />
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {homeNews.map((article) => {
                const dateText = article.date
                  ? new Date(article.date).toLocaleDateString("vi-VN")
                  : "";
                return (
                  <Link
                    key={article.id}
                    to={`/news/${article.id}`}
                    className="bg-white rounded-2xl p-6 border border-gray-100 hover:shadow-lg transition-shadow duration-300 group"
                  >
                    <div className="flex items-center justify-between mb-4">
                      <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-puerto-rico-100 text-puerto-rico-800">
                        Tin tức
                      </span>
                      <span className="text-sm text-gray-500">
                        {dateText}
                      </span>
                    </div>

                    <h3 className="text-lg font-semibold text-gray-900 mb-3 group-hover:text-puerto-rico-600 transition-colors">
                      {article.title}
                    </h3>

                    <p className="text-gray-600 text-sm mb-4 line-clamp-3">
                      {article.summary}
                    </p>

                    <span className="text-puerto-rico-600 hover:text-puerto-rico-700 font-medium text-sm flex items-center">
                      Đọc thêm <ChevronRight className="ml-1 w-3 h-3" />
                    </span>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>

        {/* FAQ Section */}
        <section className="py-16 bg-white">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-10">
              <h2 className="text-3xl font-bold text-gray-900 mb-4">
                Câu hỏi thường gặp
              </h2>
              <p className="text-gray-600">
                Một số thắc mắc phổ biến của người tham dự. Nếu bạn cần thêm thông tin, hãy xem mục Hướng dẫn gửi bài hoặc trang Liên hệ.
              </p>
            </div>

            <div className="space-y-4">
              {faqs.map((item, idx) => (
                <details
                  key={idx}
                  className="group border border-gray-200 rounded-2xl px-4 sm:px-6 py-3 sm:py-4"
                >
                  <summary className="flex items-center justify-between cursor-pointer list-none">
                    <span className="text-sm sm:text-base font-medium text-gray-900">
                      {item.q}
                    </span>
                    <span className="ml-4 text-puerto-rico-600 group-open:rotate-180 transition-transform">
                      ˅
                    </span>
                  </summary>
                  <div className="mt-2 text-sm text-gray-600">
                    {item.a}
                  </div>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-20 bg-gradient-to-r from-puerto-rico-600 to-purple-600">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-6">
              Sẵn sàng tham gia hội nghị?
            </h2>
            <p className="text-xl text-puerto-rico-100 mb-8 max-w-2xl mx-auto">
              Đăng ký ngay hôm nay để không bỏ lỡ cơ hội kết nối với cộng đồng
              nghiên cứu hàng đầu
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link
                to="/register"
                className="bg-white text-puerto-rico-600 px-8 py-4 rounded-xl hover:bg-gray-100 transition-colors font-semibold"
              >
                Đăng ký tham dự
              </Link>
              {brochureHref && (
                <a
                  href={brochureHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="border border-white text-white px-8 py-4 rounded-xl hover:bg-white/10 transition-colors font-semibold"
                >
                  Tải brochure
                </a>
              )}
            </div>
          </div>
        </section>
      </div>
    </DefaultLayout>
  );
};

export default HomePage;
