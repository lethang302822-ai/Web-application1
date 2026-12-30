import { useState } from 'react'

function CreatePostForm({ onAddPost }) {
  const [author, setAuthor] = useState('')
  const [content, setContent] = useState('')
  const [topic, setTopic] = useState('Học tập')
  const [error, setError] = useState('')

  return (
    <form
      id="create-post"
      className="create-post-form"
      onSubmit={(event) => {
        event.preventDefault()
        if (!author.trim() || !content.trim()) {
          setError('Vui lòng nhập đầy đủ tên và nội dung bài viết.')
          return
        }

        onAddPost({
          author: author.trim(),
          content: content.trim(),
          topic,
        })
        setAuthor('')
        setContent('')
        setTopic('Học tập')
        setError('')
      }}
    >
      <h2>Tạo bài viết mới</h2>
      {error && <p className="form-error" role="alert">{error}</p>}
      <label>
        Tên của bạn
        <input
          value={author}
          onChange={(event) => setAuthor(event.target.value)}
          placeholder="Nhập tên..."
        />
      </label>
      <label>
        Chủ đề
        <select value={topic} onChange={(event) => setTopic(event.target.value)}>
          <option>Học tập</option>
          <option>Công nghệ</option>
          <option>Chia sẻ</option>
        </select>
      </label>
      <label>
        Nội dung
        <textarea
          value={content}
          onChange={(event) => setContent(event.target.value)}
          placeholder="Bạn đang nghĩ gì?"
          rows="4"
        />
      </label>
      <button type="submit" className="primary-button">Đăng bài</button>
    </form>
  )
}

export default CreatePostForm
