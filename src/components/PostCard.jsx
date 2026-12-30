import { useState } from 'react'

function PostCard({ post, onLike }) {
  const [expanded, setExpanded] = useState(false)
  const isLongPost = post.content.length > 120

  return (
    <article className="post-card">
      <div className="post-header">
        <div className="avatar" aria-hidden="true">
          {post.author.charAt(0).toUpperCase()}
        </div>
        <div>
          <h3>{post.author}</h3>
          <span className="topic-badge">{post.topic}</span>
        </div>
      </div>

      <p className="post-content">
        {expanded || !isLongPost
          ? post.content
          : `${post.content.slice(0, 120)}...`}
      </p>

      {isLongPost && (
        <button
          type="button"
          className="text-button"
          onClick={() => setExpanded((value) => !value)}
        >
          {expanded ? 'Thu gọn' : 'Xem thêm'}
        </button>
      )}

      <button
        type="button"
        className={`like-button ${post.liked ? 'liked' : ''}`}
        onClick={() => onLike(post.id)}
      >
        {post.liked ? '❤️ Đã thích' : '♡ Thích'} ({post.likes})
      </button>
    </article>
  )
}

export default PostCard
