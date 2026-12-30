const topics = ['Tất cả', 'Học tập', 'Công nghệ', 'Chia sẻ']

function CommunitySidebar({ onCreatePost, onSelectTopic, selectedTopic, showMore, onToggleMore }) {
  return (
    <aside className="app-sidebar">
      <a className="sidebar-brand" href="#top">
        <span className="sidebar-brand-mark" aria-hidden="true">L</span>
        <span>
          <strong>Letters Social</strong>
          <small>Kết nối cộng đồng</small>
        </span>
      </a>

      <div className="sidebar-profile">
        <span className="sidebar-profile-avatar" aria-hidden="true">LS</span>
        <span>
          <strong>Thành viên cộng đồng</strong>
          <small>Chào mừng bạn trở lại</small>
        </span>
      </div>

      <nav className="sidebar-navigation" aria-label="Điều hướng cộng đồng">
        <a className="sidebar-link sidebar-link-active" href="#feed">
          <span className="sidebar-icon" aria-hidden="true">⌂</span>
          <span>Bảng tin</span>
        </a>
        <button type="button" className="sidebar-link" onClick={onCreatePost}>
          <span className="sidebar-icon" aria-hidden="true">＋</span>
          <span>Tạo bài viết</span>
        </button>
        <a className="sidebar-link" href="#featured">
          <span className="sidebar-icon sidebar-icon-gold" aria-hidden="true">✦</span>
          <span>Bài viết nổi bật</span>
        </a>
        {showMore && (
          <>
            <a className="sidebar-link" href="#activity">
              <span className="sidebar-icon sidebar-icon-blue" aria-hidden="true">◎</span>
              <span>Người hoạt động</span>
            </a>
            <a className="sidebar-link" href="#community-feedback">
              <span className="sidebar-icon sidebar-icon-pink" aria-hidden="true">♡</span>
              <span>Góp ý cộng đồng</span>
            </a>
          </>
        )}
        <button
          type="button"
          className="sidebar-link sidebar-more-button"
          aria-expanded={showMore}
          onClick={onToggleMore}
        >
          <span className="sidebar-icon sidebar-more-icon" aria-hidden="true">
            {showMore ? '⌃' : '⌄'}
          </span>
          <span>{showMore ? 'Thu gọn' : 'Xem thêm'}</span>
        </button>
      </nav>

      <div className="sidebar-divider" />
      <div className="sidebar-shortcuts">
        <h2>Chủ đề bạn quan tâm</h2>
        {topics.map((topic, index) => (
          <button
            type="button"
            className={`sidebar-link sidebar-topic ${selectedTopic === topic ? 'sidebar-topic-active' : ''}`}
            key={topic}
            onClick={() => onSelectTopic(topic)}
          >
            <span className={`topic-dot topic-dot-${index}`} aria-hidden="true" />
            <span>{topic === 'Tất cả' ? 'Tất cả bài viết' : topic}</span>
          </button>
        ))}
      </div>
    </aside>
  )
}

export default CommunitySidebar
