import { useEffect, useState } from 'react'
import SampleScene from './SampleScene'
import { CheckIcon, CloseIcon, FileIcon, LinkIcon, MoreIcon, UploadIcon } from './icons'
import { collectMedia, fileKind, formatFileSize } from '../utils/roomMedia'
import { sampleFiles, samplePhotos } from '../utils/sampleMedia'
import { formatDay } from '../utils/chatTimeline'
import styles from './MediaPanel.module.css'

export const MEDIA_TABS = [
  { id: 'media', label: '미디어' },
  { id: 'files', label: '파일' },
  { id: 'links', label: '링크' },
]

const PREVIEW_PHOTOS = 5
const PREVIEW_FILES = 3
const KIND_LABELS = { pdf: 'PDF', doc: '문서', sheet: '표', etc: '파일' }

function PhotoGrid({ photos, expanded, onExpand, selected, onToggle }) {
  const shown = expanded ? photos : photos.slice(0, PREVIEW_PHOTOS)
  const hidden = photos.length - shown.length

  return (
    <div className={styles.grid}>
      {shown.map((photo) => (
        <label key={photo.id} className={styles.photo}>
          <input
            type="checkbox"
            className={styles.hiddenCheck}
            aria-label={`사진 ${photo.fileName ?? ''}`}
            checked={selected.has(photo.id)}
            onChange={() => onToggle(photo.id)}
          />
          {photo.scene
            ? <SampleScene scene={photo.scene} className={styles.image} />
            : <img src={photo.fileUrl} alt="" className={styles.image} />}
          <span className={styles.photoMark}><CheckIcon size={14} /></span>
        </label>
      ))}
      {hidden > 0 && (
        <button className={styles.morePhotos} onClick={onExpand} aria-label={`사진 ${hidden}장 더 보기`}>
          +{hidden}
        </button>
      )}
    </div>
  )
}

function FileList({ files, selected, onToggle }) {
  return (
    <ul className={styles.rows}>
      {files.map((file) => {
        const kind = fileKind(file.fileName)
        return (
          <li key={file.id} className={styles.row}>
            <label className={styles.fileLabel}>
              <input
                type="checkbox"
                className={styles.hiddenCheck}
                checked={selected.has(file.id)}
                onChange={() => onToggle(file.id)}
              />
              <span className={`${styles.fileIcon} ${styles[kind]}`}>
                <span className={styles.fileType}><FileIcon size={18} />{KIND_LABELS[kind]}</span>
                <span className={styles.fileCheck}><CheckIcon size={20} /></span>
              </span>
              <span className={styles.rowText}>
                <span className={styles.rowTitle}>{file.fileName}</span>
                <span className={styles.rowMeta}>
                  <span>{formatFileSize(file.fileSize)}</span>
                  {file.createdAt && <span>{formatDay(file.createdAt)}</span>}
                </span>
              </span>
            </label>
            <button className={styles.iconBtn} aria-label={`${file.fileName} 더보기 (준비 중)`} title="파일 관리는 준비 중이에요" disabled>
              <MoreIcon size={20} />
            </button>
          </li>
        )
      })}
    </ul>
  )
}

function LinkList({ links }) {
  if (links.length === 0) {
    return <p className={styles.empty}>최근 대화에 나온 링크가 없어요. 대화에 주소를 보내면 여기에 모여요.</p>
  }
  return (
    <ul className={styles.rows}>
      {links.map((link) => (
        <li key={link.id}>
          <a className={`${styles.row} ${styles.linkRow}`} href={link.url} target="_blank" rel="noreferrer">
            <span className={`${styles.fileIcon} ${styles.etc}`}><LinkIcon size={20} /></span>
            <span className={styles.rowText}>
              <span className={styles.rowTitle}>{link.url.replace(/^https?:\/\//, '')}</span>
              {link.createdAt && <span className={styles.rowMeta}>{formatDay(link.createdAt)}</span>}
            </span>
          </a>
        </li>
      ))}
    </ul>
  )
}

/** 대화방의 사진, 파일, 링크. 넓은 화면은 대화 옆에, 좁은 화면은 아래에서 올라온다. */
export default function MediaPanel({ messages, initialTab = 'media', onClose }) {
  const [tab, setTab] = useState(initialTab)
  const [expanded, setExpanded] = useState(false)
  const [selected, setSelected] = useState(() => new Set())

  useEffect(() => {
    const closeOnEscape = (e) => {
      if (e.key === 'Escape' && !e.isComposing) onClose()
    }
    document.addEventListener('keydown', closeOnEscape)
    return () => document.removeEventListener('keydown', closeOnEscape)
  }, [onClose])

  const real = collectMedia(messages)
  const isSample = real.photos.length === 0 && real.files.length === 0
  const photos = isSample ? samplePhotos : real.photos
  const files = isSample ? sampleFiles : real.files

  const toggle = (id) => setSelected((prev) => {
    const next = new Set(prev)
    if (!next.delete(id)) next.add(id)
    return next
  })

  return (
    <>
      <div className={styles.backdrop} onClick={onClose} />
      <aside className={styles.panel} aria-label="미디어·파일">
        <div className={styles.top}>
          <div className={styles.tabs} role="tablist">
            {MEDIA_TABS.map(({ id, label }) => (
              <button
                key={id}
                role="tab"
                aria-selected={tab === id}
                className={`${styles.tab} ${tab === id ? styles.tabActive : ''}`}
                onClick={() => setTab(id)}
              >
                {label}
              </button>
            ))}
          </div>
          <button className={styles.upload} title="파일 올리기는 준비 중이에요" aria-label="올리기 (준비 중)" disabled>
            <UploadIcon size={18} />올리기
          </button>
        </div>

        <div className={styles.body} role="tabpanel">
          {isSample && tab !== 'links' && (
            <p className={styles.sampleNote}>
              아직 주고받은 파일이 없어 예시를 보여드려요. 올리기와 공유는 준비 중이에요.
            </p>
          )}

          {tab === 'media' && (
            <>
              <div className={styles.sectionHead}>
                <h3 className={styles.sectionTitle}>최근 사진</h3>
                {photos.length > PREVIEW_PHOTOS && (
                  <button
                    className={styles.textBtn}
                    aria-label={expanded ? '사진 접기' : '사진 모두 보기'}
                    onClick={() => setExpanded(!expanded)}
                  >
                    {expanded ? '접기' : '모두 보기'}
                  </button>
                )}
              </div>
              {photos.length > 0
                ? <PhotoGrid photos={photos} expanded={expanded} onExpand={() => setExpanded(true)} selected={selected} onToggle={toggle} />
                : <p className={styles.empty}>최근 대화에 사진이 없어요.</p>}

              <div className={styles.sectionHead}>
                <h3 className={styles.sectionTitle}>문서</h3>
                <button className={styles.textBtn} aria-label="문서 모두 보기" onClick={() => setTab('files')}>모두 보기</button>
              </div>
              {files.length > 0
                ? <FileList files={files.slice(0, PREVIEW_FILES)} selected={selected} onToggle={toggle} />
                : <p className={styles.empty}>최근 대화에 문서가 없어요.</p>}
            </>
          )}

          {tab === 'files' && (files.length > 0
            ? <FileList files={files} selected={selected} onToggle={toggle} />
            : <p className={styles.empty}>최근 대화에 파일이 없어요.</p>)}

          {tab === 'links' && <LinkList links={real.links} />}
        </div>

        <div className={styles.footer}>
          <button className={styles.share} title="공유는 준비 중이에요" disabled>
            {selected.size > 0 ? `선택한 ${selected.size}개 공유` : '공유할 항목을 고르세요'}
          </button>
          <button className={styles.close} aria-label="닫기" onClick={onClose}><CloseIcon /></button>
        </div>
      </aside>
    </>
  )
}
