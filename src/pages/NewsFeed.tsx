import '../styles/Home.scss'
import type { Post } from '../api'
import PostImage from '../PostImage'
import { day } from './admin/fields'
import { useList } from './Manage'

/** The gym's newest posts, for members and trainers. */
export default function NewsFeed() {
  const news = useList<Post>('member/news')
  return (
    <>
      <p className="error" role="alert">{news.error}</p>
      {!!news.items?.length && (
        <section>
          <h2>News from your gym</h2>
          <div className="news">
            {news.items.map((p) => (
              <article key={p.id} className="card">
                {p.hasImage && <PostImage path={`member/news/${p.id}/image`} alt={`Poster: ${p.title}`} />}
                <h3>{p.title}</h3>
                <small>{day(p.forDate ?? p.postedAt)}</small>
                {p.body && <p>{p.body}</p>}
              </article>
            ))}
          </div>
        </section>
      )}
    </>
  )
}
