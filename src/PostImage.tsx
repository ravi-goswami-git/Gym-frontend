import { useEffect, useState } from 'react'
import { api } from './api'

/** A news picture. Loaded through the API because it needs the sign-in token. */
export default function PostImage({ path, alt }: { path: string; alt: string }) {
  const [src, setSrc] = useState('')
  const [failed, setFailed] = useState(false)
  useEffect(() => {
    let current = true
    let url = ''
    api.image(path).then(
      (blob) => {
        if (current) setSrc(url = URL.createObjectURL(blob))
      },
      () => current && setFailed(true),
    )
    return () => {
      current = false
      URL.revokeObjectURL(url)
    }
  }, [path])

  if (failed) return <p>The picture could not be loaded.</p>
  return src ? <img className="poster" src={src} alt={alt} /> : null
}
