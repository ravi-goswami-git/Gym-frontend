import type { Post } from '../../api'
import { api } from '../../api'
import DateField, { todayIso } from '../../DateField'
import PostImage from '../../PostImage'
import Manage, { text } from '../Manage'
import { Active, Badge, day, Field, useCanChange } from './fields'

const maxSide = 1600

/** Most browsers cannot open HEIC, the iPhone format. Its large decoder loads only when a picture does not open without it. */
async function openPicture(file: File) {
  try {
    return await createImageBitmap(file)
  } catch {
    const { heicTo } = await import('heic-to')
    return await heicTo({ blob: file, type: 'bitmap' })
  }
}

/** A picture as a JPEG in base64 that is small enough to send. */
async function toJpeg(file: File) {
  const picture = await openPicture(file).catch(() => {
    throw new Error('This file is not a picture that can be opened. Use a JPG, PNG, WebP or HEIC file.')
  })
  const scale = Math.min(1, maxSide / Math.max(picture.width, picture.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.max(1, Math.round(picture.width * scale))
  canvas.height = Math.max(1, Math.round(picture.height * scale))
  const context = canvas.getContext('2d')!
  // A JPEG has no transparency, and would show it as black.
  context.fillStyle = '#fff'
  context.fillRect(0, 0, canvas.width, canvas.height)
  context.drawImage(picture, 0, 0, canvas.width, canvas.height)
  return canvas.toDataURL('image/jpeg', 0.85).split(',')[1]
}

export default function News() {
  return (
    <Manage<Post>
      title="News and posters"
      noun="post"
      path="admin/news"
      intro="Members see the 10 newest shown posts on their home page."
      canChange={useCanChange('News')}
      columns={['Title', 'Text', 'Picture', 'For date', 'Posted on', 'Status']}
      cells={(p) => [
        p.title, p.body && p.body.length > 80 ? `${p.body.slice(0, 80)}…` : p.body, p.hasImage ? 'Yes' : 'No', p.forDate && day(p.forDate), day(p.postedAt),
        p.isActive ? <Badge key="status" tone="good">Shown</Badge> : <Badge key="status" tone="off">Hidden</Badge>,
      ]}
      fields={(p) => (
        <>
          <Field label="Title" name="title" defaultValue={p?.title} required autoFocus wide />
          <DateField label="For which date (optional)" name="forDate" defaultValue={p ? p.forDate : todayIso()} />
          <label className="wide">
            Text (optional if you add a picture)
            <textarea name="body" rows={4} maxLength={2000} defaultValue={p?.body ?? ''} />
          </label>
          {p?.hasImage && (
            <div className="wide">
              <PostImage path={`admin/news/${p.id}/image`} alt={`Current picture of ${p.title}`} />
              <label className="check"><input name="removeImage" type="checkbox" />Remove this picture</label>
            </div>
          )}
          <Field label={p?.hasImage ? 'Replace the picture (optional)' : 'Poster or banner (optional)'} name="file" type="file" accept="image/*,.heic,.heif" wide />
          <Active value={p?.isActive} label="Show to members" />
        </>
      )}
      toBody={(values) => values}
      save={async (body, p) => {
        const values = body as FormData
        const file = values.get('file') as File
        return api.save('admin/news', p?.id ?? null, {
          title: text(values, 'title'),
          body: text(values, 'body'),
          forDate: text(values, 'forDate'),
          isActive: values.has('isActive'),
          removeImage: values.has('removeImage'),
          image: file.size ? await toJpeg(file) : null,
        })
      }}
    />
  )
}
