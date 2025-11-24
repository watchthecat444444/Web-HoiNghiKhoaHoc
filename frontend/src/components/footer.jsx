import React from "react";
import { Link } from "react-router-dom";
import { Facebook, Twitter, Linkedin } from "lucide-react";
import logoFull from "@/assets/logo-full.png";

const Footer = () => {
  return (
    <footer className="bg-gray-900 text-gray-300 py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Logo & Socials */}
          <div>
            <div className="flex items-center space-x-2 mb-4">
              <img src={logoFull} alt="Hội Nghị Khoa Học 2025" className="h-8 w-auto" />
              <span className="text-lg font-bold text-white">Conference 2025</span>
            </div>
            <p className="text-gray-400 text-sm mb-4">
              Nền tảng quản lý hội nghị khoa học hàng đầu Việt Nam
            </p>
            <div className="flex space-x-4">
              <a
                href="#"
                className="w-8 h-8 bg-puerto-rico-600 rounded-full flex items-center justify-center hover:bg-puerto-rico-700 transition-colors"
              >
                <Facebook className="w-4 h-4 text-white" />
              </a>
              <a
                href="#"
                className="w-8 h-8 bg-puerto-rico-400 rounded-full flex items-center justify-center hover:bg-puerto-rico-500 transition-colors"
              >
                <Twitter className="w-4 h-4 text-white" />
              </a>
              <a
                href="#"
                className="w-8 h-8 bg-puerto-rico-700 rounded-full flex items-center justify-center hover:bg-puerto-rico-800 transition-colors"
              >
                <Linkedin className="w-4 h-4 text-white" />
              </a>
            </div>
          </div>

          {/* Conference Links */}
          <div>
            <h4 className="text-white font-semibold mb-4">Hội nghị</h4>
            <ul className="space-y-2 text-sm">
              <li>
                <Link to="/about" className="hover:text-white transition-colors">
                  Giới thiệu
                </Link>
              </li>
              <li>
                <Link to="/schedule" className="hover:text-white transition-colors">
                  Lịch trình
                </Link>
              </li>
              <li>
                <Link to="/speakers" className="hover:text-white transition-colors">
                  Diễn giả
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-white transition-colors">
                  Địa điểm
                </Link>
              </li>
            </ul>
          </div>

          {/* Author Links */}
          <div>
            <h4 className="text-white font-semibold mb-4">Tác giả</h4>
            <ul className="space-y-2 text-sm">
              <li>
                <Link to="/submit-guide" className="hover:text-white transition-colors">
                  Hướng dẫn nộp bài
                </Link>
              </li>
              <li>
                <Link to="/templates" className="hover:text-white transition-colors">
                  Template
                </Link>
              </li>
              <li>
                <Link to="/criteria" className="hover:text-white transition-colors">
                  Tiêu chí đánh giá
                </Link>
              </li>
              <li>
                <Link to="/deadlines" className="hover:text-white transition-colors">
                  Hạn nộp bài
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="text-white font-semibold mb-4">Liên hệ</h4>
            <ul className="space-y-2 text-sm">
              <li className="flex items-center space-x-2">
                <span>conference@dlu.edu.vn</span>
              </li>
              <li className="flex items-center space-x-2">
                <span>+84 28 1234 5678</span>
              </li>
              <li className="flex items-center space-x-2">
                <span>TP. Đà Lạt, Lâm Đồng, Việt Nam</span>
              </li>
            </ul> 
          </div>
        </div>

        <div className="border-t border-gray-800 mt-8 pt-8 text-center text-sm text-gray-400">
          <p>&copy; 2025 Hội Nghị Khoa Học Quốc Tế. Tất cả quyền được bảo lưu.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
