import { lazy, Suspense, useState } from 'react'
import CommunitySidebar from './components/CommunitySidebar'
import CreatePostForm from './components/CreatePostForm'
import NewsFeed from './components/NewsFeed'
import { initialPosts } from './data/posts'
import './App.css'

const MapView = lazy(() => import('./components/OpenStreetMapView'))
const DEFAULT_ADDRESS = '12 Trịnh Đình Thảo, Tân Phú, Thành phố Hồ Chí Minh, Việt Nam'

function App() {
  const [posts, setPosts] = useState(initialPosts)
  const [showForm, setShowForm] = useState(false)
  const [selectedTopic, setSelectedTopic] = useState('Tất cả')
  const [likedOnly, setLikedOnly] = useState(false)
  const [showFeed, setShowFeed] = useState(true)
  const [showSidebarMore, setShowSidebarMore] = useState(false)
  const [feedback, setFeedback] = useState('')
  const [feedbackMessage, setFeedbackMessage] = useState('')
  const [showMap, setShowMap] = useState(false)
  const [selectedLocation, setSelectedLocation] = useState(null)
  const [mapError, setMapError] = useState('')

  function handleAddPost(post) {
    setPosts((current) => [
      {
        id: Date.now(),
        ...post,
        likes: 0,
        liked: false,
      },
      ...current,
    ])
  }

  function handleLike(id) {
    setPosts((current) =>
      current.map((post) =>
        post.id === id
          ? {
              ...post,
              liked: !post.liked,
              likes: post.likes + (post.liked ? -1 : 1),
            }
          : post,
      ),
    )
  }

  const filteredPosts = posts.filter(
    (post) =>
      (selectedTopic === 'Tất cả' || post.topic === selectedTopic) &&
      (!likedOnly || post.liked),
  )
  const featuredPosts = [...posts]
    .sort((first, second) => second.likes - first.likes)
    .slice(0, 2)

  const hasFilters = selectedTopic !== 'Tất cả' || likedOnly

  function clearFilters() {
    setSelectedTopic('Tất cả')
    setLikedOnly(false)
  }

  function handleFeedback(event) {
    event.preventDefault()
    if (!feedback.trim()) return
    setFeedbackMessage('Cảm ơn bạn đã gửi góp ý!')
    setFeedback('')
  }

  function handleSidebarTopicSelect(topic) {
    setSelectedTopic(topic)
    setLikedOnly(false)
    setShowFeed(true)
  }

  return (
    <div className="app-shell" id="top">
      <CommunitySidebar
        onCreatePost={() => setShowForm(true)}
        onSelectTopic={handleSidebarTopicSelect}
        selectedTopic={selectedTopic}
        showMore={showSidebarMore}
        onToggleMore={() => setShowSidebarMore((value) => !value)}
      />

      <header className="app-header">
        <div>
          <p className="eyebrow">Letters Social Mini 4.1</p>
          <h1>Bảng tin cộng đồng</h1>
        </div>
        <div className="header-actions">
          <button
            type="button"
            className="secondary-button"
            onClick={() => setShowFeed((value) => !value)}
          >
            {showFeed ? 'Ẩn bảng tin' : 'Hiện bảng tin'}
          </button>
          <button
            type="button"
            className="primary-button"
            onClick={() => setShowForm((value) => !value)}
          >
            {showForm ? 'Đóng biểu mẫu' : 'Tạo bài viết'}
          </button>
        </div>
      </header>

      <main>
        {showForm && <CreatePostForm onAddPost={handleAddPost} />}

        {showFeed && (
          <div className="content-layout">
            <section className="feed-section" id="feed">
              <div className="filters">
                <label htmlFor="topic-filter">
                  Chủ đề:
                  <select
                    id="topic-filter"
                    value={selectedTopic}
                    onChange={(event) => setSelectedTopic(event.target.value)}
                  >
                    <option>Tất cả</option>
                    <option>Học tập</option>
                    <option>Công nghệ</option>
                    <option>Chia sẻ</option>
                  </select>
                </label>

                <label className="checkbox-label">
                  <input
                    type="checkbox"
                    checked={likedOnly}
                    onChange={(event) => setLikedOnly(event.target.checked)}
                  />
                  Chỉ xem bài đã thích
                </label>

                {hasFilters && (
                  <button type="button" className="clear-button" onClick={clearFilters}>
                    Xóa bộ lọc
                  </button>
                )}
              </div>

              <p className="post-count">
                Đang hiển thị {filteredPosts.length}/{posts.length} bài viết
              </p>

              <NewsFeed posts={filteredPosts} onLike={handleLike} />
            </section>

            <aside className="sidebar">
              <section className="featured-panel" id="featured">
                <div className="sidebar-heading">
                  <h2>Bài viết nổi bật</h2>
                  <span aria-hidden="true">✦</span>
                </div>
                {featuredPosts.length > 0 ? (
                  <ul className="featured-list">
                    {featuredPosts.map((post) => (
                      <li className="featured-post" key={post.id}>
                        <span className="featured-topic">{post.topic}</span>
                        <p>{post.content}</p>
                        <span className="featured-likes">♥ {post.likes} lượt thích</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="featured-empty">Chưa có bài viết nổi bật.</p>
                )}
              </section>

              <section className="activity-panel" id="activity">
                <div className="activity-heading">
                  <div>
                    <h2>Người hoạt động</h2>
                    <p>Cộng đồng đang trực tuyến</p>
                  </div>
                  <span className="online-count">3</span>
                </div>

                <ul className="activity-list">
                  <li className="activity-person">
                    <span className="activity-avatar avatar-purple">MA</span>
                    <span className="activity-details">
                      <strong>Minh Anh</strong>
                      <small>Đang học tập</small>
                    </span>
                    <span className="online-indicator" aria-label="Đang hoạt động" />
                  </li>
                  <li className="activity-person">
                    <span className="activity-avatar avatar-blue">QH</span>
                    <span className="activity-details">
                      <strong>Quang Huy</strong>
                      <small>Đang chia sẻ</small>
                    </span>
                    <span className="online-indicator" aria-label="Đang hoạt động" />
                  </li>
                  <li className="activity-person">
                    <span className="activity-avatar avatar-pink">LC</span>
                    <span className="activity-details">
                      <strong>Linh Chi</strong>
                      <small>Vừa tham gia</small>
                    </span>
                    <span className="online-indicator" aria-label="Đang hoạt động" />
                  </li>
                </ul>
              </section>
            </aside>
          </div>
        )}
      </main>

      <footer>
        <section className="location-section" aria-labelledby="location-title">
          <div className="location-heading">
            <div>
              <h2 id="location-title">Khám phá địa điểm</h2>
              <p>Tìm kiếm hoặc chọn một vị trí trên bản đồ.</p>
            </div>
            <button
              type="button"
              className="secondary-button"
              aria-expanded={showMap}
              onClick={() => {
                setShowMap((value) => !value)
                setMapError('')
              }}
            >
              {showMap ? 'Ẩn bản đồ' : 'Hiện bản đồ'}
            </button>
          </div>

          <p className="location-coordinates" aria-live="polite">
            {selectedLocation
              ? `Vị trí đã chọn: ${selectedLocation[1].toFixed(6)}, ${selectedLocation[0].toFixed(6)}`
              : `Vị trí mặc định: ${DEFAULT_ADDRESS}`}
            {selectedLocation && <span>(vĩ độ, kinh độ)</span>}
          </p>

          {showMap && (
            <>
              <Suspense fallback={<p className="map-configuration-message">Đang tải bản đồ...</p>}>
                <MapView
                  defaultAddress={DEFAULT_ADDRESS}
                  selectedLocation={selectedLocation}
                  onLocationChange={setSelectedLocation}
                  onError={setMapError}
                />
              </Suspense>
              {mapError && <p className="map-error" role="alert">{mapError}</p>}
            </>
          )}
        </section>

        <form id="community-feedback" className="feedback-form" onSubmit={handleFeedback}>
          <div>
            <h2>Góp ý cho cộng đồng</h2>
            <p>Mọi ý kiến đóng góp đều rất quý giá.</p>
          </div>
          <div className="feedback-input">
            <input
              value={feedback}
              onChange={(event) => setFeedback(event.target.value)}
              placeholder="Nhập góp ý..."
              aria-label="Góp ý"
            />
            <button type="submit" className="secondary-button">Gửi</button>
          </div>
        </form>
        {feedbackMessage && <p className="feedback-success">{feedbackMessage}</p>}
        <div className="footer-bottom">
          <span className="footer-brand">Letters Social Mini</span>
          <span>© 2026 Letters Social Mini. Kết nối và chia sẻ tích cực.</span>
        </div>
      </footer>
    </div>
  )
}

export default App
