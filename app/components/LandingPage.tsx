"use client";

import { FormEvent, useEffect, useState } from "react";
import Image from "next/image";

const navItems = [
  ["Tổng quan", "#tong-quan"], ["Vị trí", "#vi-tri"],
  ["Tiện ích", "#tien-ich"], ["Căn hộ", "#can-ho"],
  ["Tiến độ", "#tien-do"],
] as const;

const galleryItems = [
  { src: "/images/can-ho-mau-01.jpg", alt: "Không gian phòng khách căn hộ tham khảo với tông gỗ sáng", label: "Không gian sinh hoạt" },
  { src: "/images/can-ho-mau-02.jpg", alt: "Phòng khách căn hộ tham khảo có ban công và ánh sáng tự nhiên", label: "Ánh sáng tự nhiên" },
  { src: "/images/can-ho-mau-03.jpg", alt: "Phòng ngủ căn hộ tham khảo với thiết kế ấm áp", label: "Không gian riêng tư" },
] as const;

const amenities = [
  { number: "01", title: "Cảnh quan xanh", body: "Gần 7.700 m² đất cây xanh công cộng được quy hoạch để tạo khoảng thở giữa nhịp sống đô thị.", src: "/images/canh-quan-phoi-canh.jpg", alt: "Phối cảnh không gian cảnh quan xanh giữa các khối nhà" },
  { number: "02", title: "Không gian thư giãn", body: "Hệ tiện ích nội khu được định hướng để cư dân có thể vận động, thư giãn và kết nối mỗi ngày.", src: "/images/ho-boi-phoi-canh.jpg", alt: "Phối cảnh hồ bơi và cảnh quan nội khu" },
  { number: "03", title: "Nhịp sống gia đình", body: "Nhà trẻ và khu sinh hoạt cộng đồng nằm trong nhóm tiện ích đã được đưa vào định hướng quy hoạch.", src: "/images/khu-vui-choi-minh-hoa.jpg", alt: "Hình minh họa khu vui chơi trong nhà dành cho trẻ em" },
] as const;

const milestones = [
  ["2025", "Hoàn tất thủ tục đấu giá khu đất", "Quỹ đất được đưa ra đấu giá theo phương án được cơ quan có thẩm quyền phê duyệt."],
  ["02.2026", "Quyết định giao và cho thuê đất", "Một mốc pháp lý quan trọng để triển khai khu nhà ở phức hợp cao tầng tại Tam Hiệp."],
  ["27.05.2026", "Lễ động thổ dự án", "Bcons tổ chức động thổ dự án với quy mô hơn 2.800 căn hộ tại Đồng Nai."],
  ["Đang cập nhật", "Bảng hàng và kế hoạch bàn giao", "Thông tin sẽ được bổ sung khi có công bố chính thức từ đơn vị triển khai dự án."],
] as const;

const faqs = [
  ["Bcons Central Park ở đâu?", "Khu đất dự án thuộc phường Tam Hiệp, Đồng Nai; phía Nam giáp đường Phan Trung theo hồ sơ công khai. Đây là khu vực kết nối với mạng lưới tiện ích hiện hữu của Biên Hòa."],
  ["Giá bán Bcons Central Park đã được công bố chưa?", "Chưa có bảng giá chính thức được xác minh tại thời điểm cập nhật. Bạn có thể để lại thông tin để nhận thông báo khi bảng hàng và chính sách thanh toán được công bố."],
  ["Quy mô dự án Bcons Central Park ra sao?", "Nguồn công khai xác nhận khu đất khoảng 27.455,7 m², gồm 22 tầng nổi, 2 tầng hầm, hơn 2.800 căn hộ và gần 7.700 m² đất cây xanh."],
  ["Tiện ích Bcons Central Park dự kiến gồm những gì?", "Định hướng quy hoạch có thương mại – dịch vụ, nhà trẻ, khu sinh hoạt cộng đồng, bãi đậu xe, cây xanh công cộng và hạ tầng kỹ thuật đồng bộ."],
  ["Bcons Central Park có những loại căn hộ nào?", "Cơ cấu căn 1–3 phòng ngủ và tiêu chuẩn bàn giao chưa có tài liệu chính thức được xác minh. Hình nội thất trên website chỉ là không gian tham khảo."],
  ["Pháp lý và tiến độ Bcons Central Park hiện thế nào?", "Dự án đã có quyết định giao, cho thuê đất và tổ chức lễ động thổ ngày 27.05.2026. Các mốc tiếp theo sẽ được cập nhật khi có công bố chính thức."],
  ["Đăng ký nhận bảng giá Bcons Central Park bằng cách nào?", "Bạn chỉ cần để lại họ tên và số điện thoại ở biểu mẫu cuối trang. Bộ phận tư vấn sẽ liên hệ khi bảng giá hoặc chính sách mới được công bố."],
] as const;

function BrandLockup({ priority = false }: { priority?: boolean }) {
  return (
    <>
      <span className="brand-logo-frame">
        <Image
          className="brand-logo"
          src="/images/logo-bcons.jpg"
          alt="Logo Tập đoàn Bcons"
          width={781}
          height={400}
          sizes="140px"
          priority={priority}
        />
      </span>
      <span className="brand-project-name">Central Park</span>
    </>
  );
}

type SubmitState = { type: "idle" | "loading" | "success" | "error"; message: string };

export default function LandingPage() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeGallery, setActiveGallery] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [submitState, setSubmitState] = useState<SubmitState>({ type: "idle", message: "" });
  const activeImage = galleryItems[activeGallery];

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 28);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const nodes = document.querySelectorAll<HTMLElement>("[data-reveal]");
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px" });
    nodes.forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") { setLightboxOpen(false); setMenuOpen(false); }
      if (lightboxOpen && event.key === "ArrowRight") setActiveGallery((value) => (value + 1) % galleryItems.length);
      if (lightboxOpen && event.key === "ArrowLeft") setActiveGallery((value) => (value - 1 + galleryItems.length) % galleryItems.length);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lightboxOpen]);

  useEffect(() => {
    document.body.style.overflow = lightboxOpen || menuOpen ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [lightboxOpen, menuOpen]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const fullName = String(data.get("fullName") || "").trim();
    const phone = String(data.get("phone") || "").trim();
    const interest = String(data.get("interest") || "").trim();
    if (fullName.length < 2 || phone.replace(/\D/g, "").length < 9) {
      setSubmitState({ type: "error", message: "Vui lòng nhập họ tên và số điện thoại hợp lệ." });
      return;
    }
    const search = new URLSearchParams(window.location.search);
    setSubmitState({ type: "loading", message: "Đang gửi thông tin…" });
    try {
      const response = await fetch("/api/leads", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName, phone, ...(interest ? { interest } : {}),
          consent: data.get("consent") === "on", website: String(data.get("website") || ""),
          utmSource: search.get("utm_source"), utmMedium: search.get("utm_medium"),
          utmCampaign: search.get("utm_campaign"), utmTerm: search.get("utm_term"),
          utmContent: search.get("utm_content"),
        }),
      });
      const result = (await response.json()) as { message?: string };
      if (!response.ok) throw new Error(result.message || "Không thể gửi thông tin.");
      setSubmitState({ type: "success", message: result.message || "Đã nhận thông tin. Cảm ơn bạn!" });
      form.reset();
    } catch (error) {
      setSubmitState({ type: "error", message: error instanceof Error ? error.message : "Có lỗi xảy ra. Vui lòng thử lại sau." });
    }
  }

  return (
    <main>
      <a className="skip-link" href="#noi-dung-chinh">Đi tới nội dung chính</a>
      <header className={`site-header ${scrolled ? "is-scrolled" : ""}`}>
        <a className="brand" href="#top" aria-label="Bcons Central Park - Trang chủ">
          <BrandLockup priority />
        </a>
        <nav className="desktop-nav" aria-label="Điều hướng chính">
          {navItems.map(([label, href]) => <a href={href} key={href}>{label}</a>)}
        </nav>
        <a className="header-cta" href="#lien-he">Nhận thông tin <span aria-hidden="true">↗</span></a>
        <button className={`menu-button ${menuOpen ? "is-open" : ""}`} type="button" aria-label={menuOpen ? "Đóng menu" : "Mở menu"} aria-expanded={menuOpen} onClick={() => setMenuOpen((value) => !value)}><span /><span /></button>
      </header>

      <div className={`mobile-menu ${menuOpen ? "is-open" : ""}`} aria-hidden={!menuOpen}>
        <div className="mobile-menu-inner"><p>Khám phá dự án</p>
          {navItems.map(([label, href], index) => <a href={href} key={href} onClick={() => setMenuOpen(false)}><span>0{index + 1}</span>{label}</a>)}
          <a className="mobile-menu-cta" href="#lien-he" onClick={() => setMenuOpen(false)}>Đăng ký tư vấn</a>
        </div>
      </div>

      <section className="hero" id="top" aria-labelledby="hero-title">
        <Image className="hero-image" src="/images/bcons-central-park-hero.jpg" alt="Phối cảnh tổng thể Bcons Central Park tại Tam Hiệp" fill priority sizes="100vw" />
        <div className="hero-shade" /><div className="hero-glow" />
        <div className="hero-content" id="noi-dung-chinh">
          <p className="hero-kicker">TỔ HỢP NHÀ Ở CAO TẦNG · TAM HIỆP, ĐỒNG NAI</p>
          <h1 id="hero-title">Bcons Central Park<span>Căn hộ mới tại Tam Hiệp, Biên Hòa.</span></h1>
          <p className="hero-intro">Thông tin dự án Bcons Central Park được cập nhật theo nguồn công khai: vị trí trên trục Phan Trung, quy mô, tiện ích, pháp lý, tiến độ và bảng giá khi công bố.</p>
          <div className="hero-actions">
            <a className="button button-primary" href="#lien-he">Nhận bộ thông tin <span aria-hidden="true">↗</span></a>
            <a className="button button-ghost" href="#tong-quan">Khám phá dự án <span aria-hidden="true">↓</span></a>
          </div>
        </div>
        <div className="hero-facts" aria-label="Thông tin nổi bật">
          <div><strong>2,75</strong><span>ha quỹ đất</span></div>
          <div><strong>22 + 2</strong><span>tầng nổi · tầng hầm</span></div>
          <div><strong>≈ 2.820</strong><span>căn hộ dự kiến</span></div>
          <div><strong>≈ 7.700</strong><span>m² đất cây xanh</span></div>
        </div>
        <p className="hero-caption">Hình ảnh phối cảnh minh họa</p>
      </section>

      <section className="intro-section section" id="tong-quan">
        <div className="section-shell">
          <div className="section-heading split-heading" data-reveal>
            <div><p className="eyebrow"><span>01</span> Tổng quan</p><h2>Tổng quan dự án Bcons Central Park.</h2></div>
            <p className="lead-copy">Bcons Central Park là tên nhận diện thị trường của dự án khu nhà ở phức hợp cao tầng tại phường Tam Hiệp. Dự án còn được tìm kiếm với các tên Bcons Tam Hiệp, Bcons Phan Trung và Bcons Biên Hòa.</p>
          </div>
          <div className="overview-grid">
            <figure className="overview-visual" data-reveal>
              <Image src="/images/tong-quan-phoi-canh.jpg" alt="Phối cảnh các khối căn hộ Bcons Central Park" fill sizes="(max-width: 760px) 100vw, 60vw" />
              <figcaption>Phối cảnh minh họa · Thiết kế thực tế có thể thay đổi</figcaption>
            </figure>
            <div className="overview-copy" data-reveal>
              <span className="large-index">01—04</span><h3>Sống trọn trong một hệ sinh thái vừa đủ.</h3>
              <p>Thương mại – dịch vụ, nhà trẻ, khu sinh hoạt cộng đồng, bãi đậu xe và cảnh quan xanh được tích hợp trong định hướng quy hoạch, đưa các nhu cầu thiết yếu về gần hơn với nơi ở.</p>
              <div className="feature-list">
                <div><span>01</span><p>Kết nối đô thị hiện hữu</p></div><div><span>02</span><p>Tiện ích phục vụ đa thế hệ</p></div><div><span>03</span><p>Không gian xanh đan cài</p></div>
              </div>
            </div>
          </div>
          <div className="legal-note" data-reveal><span className="legal-note-icon" aria-hidden="true">i</span><div><strong>Thông tin minh bạch</strong><p>Tên pháp lý theo nguồn công khai: “Dự án Khu nhà ở phức hợp cao tầng phường Tam Hiệp”. Giá bán, chính sách và thời gian bàn giao đang chờ công bố chính thức.</p></div></div>
        </div>
      </section>

      <section className="location-section section" id="vi-tri">
        <div className="section-shell">
          <div className="location-top" data-reveal><p className="eyebrow eyebrow-light"><span>02</span> Vị trí</p><h2>Vị trí Bcons Central Park trên trục Phan Trung.</h2><p>Khu đất thuộc phường Tam Hiệp, Đồng Nai; phía Nam giáp đường Phan Trung. Từ đây, cư dân tiếp cận hệ thống giáo dục, y tế, thương mại và các trục giao thông của khu vực Biên Hòa.</p></div>
          <div className="location-grid">
            <div className="location-map" data-reveal>
              <iframe title="Bản đồ khu vực Phan Trung, Tam Hiệp, Đồng Nai" src="https://www.google.com/maps?q=Phan+Trung,+Tam+Hi%E1%BB%87p,+%C4%90%E1%BB%93ng+Nai&output=embed" loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
              <a href="https://www.google.com/maps/search/?api=1&query=Phan+Trung%2C+Tam+Hi%E1%BB%87p%2C+%C4%90%E1%BB%93ng+Nai" target="_blank" rel="noreferrer">Mở Google Maps <span aria-hidden="true">↗</span></a>
            </div>
            <div className="location-details" data-reveal>
              <p className="micro-label">VỊ TRÍ ĐƯỢC XÁC MINH</p><h3>Phường Tam Hiệp,<br />tỉnh Đồng Nai</h3><p>Thửa đất số 71, tờ bản đồ địa chính số 86; tiếp giáp trục Phan Trung ở phía Nam theo hồ sơ công khai của tỉnh Đồng Nai.</p>
              <div className="route-list"><div><span>A</span><p><strong>Khu dân cư hiện hữu</strong> Bao quanh quỹ đất dự án</p></div><div><span>B</span><p><strong>Hệ tiện ích ngoại khu</strong> Giáo dục · y tế · thương mại</p></div><div><span>C</span><p><strong>Kết nối liên vùng</strong> Theo định hướng hạ tầng Đồng Nai</p></div></div>
              <small>Thời gian và khoảng cách di chuyển phụ thuộc lộ trình, mật độ giao thông thực tế.</small>
            </div>
          </div>
        </div>
      </section>

      <section className="amenities-section section" id="tien-ich">
        <div className="section-shell">
          <div className="section-heading amenities-heading" data-reveal><div><p className="eyebrow"><span>03</span> Tiện ích dự kiến</p><h2>Tiện ích Bcons Central Park dự kiến.</h2></div><p>Trải nghiệm sống được tổ chức quanh những nhu cầu thiết thực: nghỉ ngơi, vận động, vui chơi, học tập và kết nối cộng đồng.</p></div>
          <div className="amenity-list">{amenities.map((item) => <article className="amenity-card" key={item.number} data-reveal><div className="amenity-image-wrap"><Image src={item.src} alt={item.alt} fill sizes="(max-width: 760px) 82vw, 33vw" /><span>{item.number}</span></div><div className="amenity-copy"><h3>{item.title}</h3><p>{item.body}</p><small>Hình ảnh minh họa / phối cảnh</small></div></article>)}</div>
          <div className="planning-strip" data-reveal><p className="micro-label">TRONG ĐỊNH HƯỚNG QUY HOẠCH</p><div className="planning-items">{[["TM", "Thương mại – dịch vụ"], ["NT", "Nhà trẻ"], ["CĐ", "Sinh hoạt cộng đồng"], ["CX", "Cây xanh công cộng"], ["BX", "Bãi đậu xe & hạ tầng"]].map(([abbr, label]) => <div key={abbr}><span>{abbr}</span><p>{label}</p></div>)}</div></div>
        </div>
      </section>

      <section className="residence-section section" id="can-ho">
        <div className="section-shell"><div className="residence-grid">
          <div className="residence-copy" data-reveal><p className="eyebrow eyebrow-light"><span>04</span> Không gian căn hộ</p><h2>Không gian căn hộ<br /><em>Bcons Central Park.</em></h2><p>Những gợi ý không gian dưới đây thể hiện tinh thần sống hiện đại, ưu tiên ánh sáng và công năng. Cơ cấu căn hộ, vật liệu và tiêu chuẩn bàn giao chính thức đang được cập nhật.</p>
            <div className="gallery-controls" aria-label="Chọn hình căn hộ">{galleryItems.map((item, index) => <button type="button" key={item.src} className={activeGallery === index ? "is-active" : ""} onClick={() => setActiveGallery(index)} aria-label={`Xem ${item.label}`} aria-pressed={activeGallery === index}><span>0{index + 1}</span>{item.label}</button>)}</div>
          </div>
          <div className="residence-gallery" data-reveal><button type="button" className="gallery-main" onClick={() => setLightboxOpen(true)} aria-label={`Phóng to: ${activeImage.label}`}><Image src={activeImage.src} alt={activeImage.alt} width={1024} height={576} sizes="(max-width: 760px) 100vw, 60vw" /><span className="expand-icon" aria-hidden="true">↗</span><span className="gallery-label">Hình ảnh căn hộ tham khảo</span></button><div className="gallery-counter"><span>0{activeGallery + 1}</span><i /><span>0{galleryItems.length}</span></div></div>
        </div></div>
      </section>

      <section className="timeline-section section" id="tien-do"><div className="section-shell">
        <div className="section-heading timeline-heading" data-reveal><div><p className="eyebrow"><span>05</span> Dấu mốc dự án</p><h2>Tiến độ và pháp lý Bcons Central Park.</h2></div><p>Chúng tôi chỉ hiển thị thông tin đã xuất hiện trong nguồn công khai và cập nhật mốc tiếp theo khi có công bố chính thức.</p></div>
        <div className="timeline" data-reveal>{milestones.map(([date, title, body], index) => <article key={date} className={index === 2 ? "is-current" : ""}><div className="timeline-marker"><span>{index + 1}</span></div><p className="timeline-date">{date}</p><h3>{title}</h3><p>{body}</p></article>)}</div>
      </div></section>

      <section className="faq-section section" id="faq"><div className="section-shell faq-grid">
        <div className="faq-heading" data-reveal><p className="eyebrow"><span>06</span> Câu hỏi thường gặp</p><h2>Thông tin Bcons Central Park thường được tìm kiếm.</h2><p>Cập nhật gần nhất: 18.08.2026</p></div>
        <div className="faq-list" data-reveal>{faqs.map(([question, answer], index) => <details key={question} open={index === 0}><summary><span>0{index + 1}</span>{question}<i aria-hidden="true">+</i></summary><p>{answer}</p></details>)}</div>
      </div></section>

      <section className="contact-section section" id="lien-he"><div className="contact-orb contact-orb-one" /><div className="contact-orb contact-orb-two" /><div className="section-shell contact-grid">
        <div className="contact-copy" data-reveal><p className="eyebrow eyebrow-light"><span>07</span> Nhận thông tin</p><h2>Nhận bảng giá Bcons Central Park<br /><em>khi được công bố.</em></h2><p>Để lại thông tin để nhận cập nhật về bảng hàng, chính sách thanh toán và tiến độ ngay khi có công bố chính thức.</p><div className="contact-promise"><span aria-hidden="true">✓</span><p><strong>Tư vấn có chọn lọc</strong> Không gửi thông tin dồn dập, không chia sẻ dữ liệu của bạn.</p></div></div>
        <form className="lead-form" onSubmit={handleSubmit} data-reveal noValidate>
          <div className="form-heading"><p>ĐĂNG KÝ TƯ VẤN</p><span>01 phút</span></div>
          <label><span>Họ và tên *</span><input type="text" name="fullName" autoComplete="name" placeholder="Nguyễn Minh Anh" minLength={2} maxLength={100} required /></label>
          <label><span>Số điện thoại *</span><input type="tel" name="phone" autoComplete="tel" inputMode="tel" placeholder="09xx xxx xxx" minLength={9} maxLength={20} required /></label>
          <label><span>Nhu cầu quan tâm</span><select name="interest" defaultValue=""><option value="" disabled>Chọn nhu cầu của bạn</option><option value="home">Tìm nơi an cư</option><option value="investment">Tìm hiểu đầu tư</option><option value="price">Nhận giá và chính sách</option><option value="other">Nhu cầu khác</option></select></label>
          <label className="honeypot" aria-hidden="true">Website<input type="text" name="website" tabIndex={-1} autoComplete="off" /></label>
          <label className="consent-row"><input type="checkbox" name="consent" required /><span>Tôi đồng ý để bộ phận tư vấn liên hệ và xử lý thông tin theo mục đích tư vấn dự án.</span></label>
          <button className="submit-button" type="submit" disabled={submitState.type === "loading"}>{submitState.type === "loading" ? "Đang gửi…" : "Gửi thông tin"}<span aria-hidden="true">↗</span></button>
          {submitState.message && <p className={`form-message ${submitState.type}`} role="status">{submitState.message}</p>}
        </form>
      </div></section>

      <section className="sources-section" aria-label="Nguồn thông tin"><div className="section-shell sources-inner"><div><p className="micro-label">NGUỒN THAM KHẢO CHÍNH</p><p>Dữ liệu được đối chiếu tại thời điểm 18.08.2026 từ nguồn công khai.</p></div><div className="source-links">
        <a href="https://bcons.com.vn/tap-doan-bcons-dong-tho-du-an-khu-nha-o-phuc-hop-cao-tang-phuong-tam-hiep/" target="_blank" rel="noreferrer">Bcons <span>↗</span></a>
        <a href="https://dongnai.gov.vn/vi/news/du-an-de-an-phat-trien-ktxh/tap-doan-bcons-dong-tho-du-an-nha-o-cao-tang-hon-2-8-ngan-can-ho-tai-dong-nai-61966.html" target="_blank" rel="noreferrer">Cổng TT Đồng Nai <span>↗</span></a>
        <a href="https://dongnai.gov.vn/vi/news/Tin-chi-dao-dieu-hanh/quyet-dinh-ve-viec-giao-dat-cho-thue-dat-thong-qua-dau-gia-quyen-su-dung-dat-de-thuc-hien-du-an-khu-nha-o-phuc-hop-cao-tang-phuong-tam-hiep-tinh-dong-nai-59705.html" target="_blank" rel="noreferrer">Hồ sơ giao đất <span>↗</span></a>
      </div></div></section>

      <footer className="site-footer"><div className="section-shell footer-top"><a className="brand footer-brand" href="#top" aria-label="Về đầu trang"><BrandLockup /></a><div className="footer-title"><p>TỔ HỢP NHÀ Ở CAO TẦNG</p><h2>Một nhịp sống mới tại Tam Hiệp.</h2></div><a className="footer-up" href="#top" aria-label="Lên đầu trang">↑</a></div><div className="section-shell footer-bottom"><p>“Bcons Central Park” là tên nhận diện được sử dụng trên thị trường. Hình ảnh phối cảnh chỉ mang tính minh họa. Thông tin chính thức căn cứ hồ sơ và công bố của đơn vị triển khai dự án.</p><p>© 2026 Bcons Central Park · Landing page thông tin dự án</p></div></footer>

      <a className="mobile-sticky-cta" href="#lien-he">Nhận thông tin dự án <span aria-hidden="true">↗</span></a>

      {lightboxOpen && <div className="lightbox" role="dialog" aria-modal="true" aria-label="Thư viện căn hộ">
        <button className="lightbox-backdrop" type="button" aria-label="Đóng thư viện" onClick={() => setLightboxOpen(false)} /><button className="lightbox-close" type="button" aria-label="Đóng" onClick={() => setLightboxOpen(false)}>×</button>
        <button className="lightbox-arrow lightbox-prev" type="button" aria-label="Ảnh trước" onClick={() => setActiveGallery((value) => (value - 1 + galleryItems.length) % galleryItems.length)}>←</button>
        <figure><Image src={activeImage.src} alt={activeImage.alt} width={1024} height={576} sizes="90vw" /><figcaption>{activeImage.label} · Hình ảnh căn hộ tham khảo</figcaption></figure>
        <button className="lightbox-arrow lightbox-next" type="button" aria-label="Ảnh tiếp theo" onClick={() => setActiveGallery((value) => (value + 1) % galleryItems.length)}>→</button>
      </div>}
    </main>
  );
}
