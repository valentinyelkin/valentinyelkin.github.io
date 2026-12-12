import { useEffect, useState } from 'react'
import { Check, Copy, Download, WrapText } from 'lucide-react'
import { changeOfflineSection, isSectionSaved, supportsOffline } from '../offline'

export function OfflineSection({ url }: { url: string }) {
  const [saved, setSaved] = useState(false)
  const [pending, setPending] = useState(true)
  const [message, setMessage] = useState('')

  useEffect(() => {
    let active = true
    isSectionSaved(url).then(value => {
      if (active) setSaved(value)
    }).catch(() => {
      if (active) setMessage('Не вдалося перевірити офлайн-копію.')
    }).finally(() => {
      if (active) setPending(false)
    })
    return () => { active = false }
  }, [url])

  if (!supportsOffline) return null

  async function toggle() {
    setPending(true)
    setMessage('')
    try {
      await changeOfflineSection(url, !saved)
      setMessage(saved ? 'Офлайн-копію видалено.' : 'Цей розділ доступний без інтернету.')
      setSaved(!saved)
    } catch {
      setMessage(saved ? 'Не вдалося видалити офлайн-копію.' : 'Не вдалося зберегти розділ. Перевірте підключення й спробуйте ще раз.')
    } finally {
      setPending(false)
    }
  }

  return <div className="section-tools">
    <button className="button secondary" aria-pressed={saved} disabled={pending} onClick={toggle}>
      {saved ? <Check size={17} aria-hidden="true" /> : <Download size={17} aria-hidden="true" />}
      {saved ? 'Збережено офлайн' : 'Зберегти офлайн'}
    </button>
    <p className="tool-status" role="status">{message}</p>
  </div>
}

export function CodeExample({ text }: { text: string }) {
  const [wrapped, setWrapped] = useState(false)
  const [copied, setCopied] = useState('')

  async function copy() {
    try {
      await navigator.clipboard.writeText(text)
      setCopied('Скопійовано.')
    } catch {
      setCopied('Не вдалося скопіювати. Спробуйте виділити код і скопіювати вручну.')
    }
  }

  return <>
    <div className="code-actions">
      <button className="button secondary" onClick={copy}><Copy size={16} aria-hidden="true" /> Копіювати</button>
      <button className="button secondary" aria-pressed={wrapped} onClick={() => setWrapped(value => !value)}>
        <WrapText size={16} aria-hidden="true" /> Переносити рядки
      </button>
    </div>
    <pre className="example-code" data-wrap={wrapped} tabIndex={0}><code>{text}</code></pre>
    <p className="tool-status" role="status">{copied}</p>
  </>
}
