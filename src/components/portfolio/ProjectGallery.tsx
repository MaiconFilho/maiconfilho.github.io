import { ArrowLeft, ArrowRight, Maximize2 } from 'lucide-react'
import { useId } from 'react'
import { useTranslation } from 'react-i18next'
import type { Project } from '../../data/portfolio'
import type { ProjectImage } from '../../data/projectGalleries'
import { defaultLanguage, getLanguage } from '../../i18n/resources'
import { PanelDialog } from '../site/PanelDialog'

interface GalleryProps {
  project: Project
  title: string
  images: readonly ProjectImage[]
  active: number
  onChange: (index: number) => void
}

function GalleryPicture({ project, file, index, title, eager = false }: {
  project: Project
  file: ProjectImage
  index: number
  title: string
  eager?: boolean
}) {
  const { t, i18n } = useTranslation()
  const language = getLanguage(i18n.resolvedLanguage) ?? defaultLanguage
  const alt = file.description?.[language] ?? t(file.placeholder ? 'internal.project.placeholderAlt' : 'internal.project.imageAlt', { index: index + 1, project: title })

  return (
    <img
      className="project-gallery__picture"
      src={`${import.meta.env.BASE_URL}projetos/${project.slug}/${file.file}`}
      width={file.width}
      height={file.height}
      alt={alt}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
    />
  )
}

function GalleryControls({ active, count, onChange }: { active: number; count: number; onChange: (index: number) => void }) {
  const { t } = useTranslation()
  return (
    <div className="project-gallery__controls">
      <button
        className="site-control home-carousel__button"
        type="button"
        onClick={() => onChange(active - 1)}
        disabled={active === 0}
        aria-label={t('internal.project.previousImage')}
      >
        <ArrowLeft size={17} aria-hidden="true" />
      </button>
      <p role="status">{t('internal.project.imageCount', { current: active + 1, total: count })}</p>
      <button
        className="site-control home-carousel__button"
        type="button"
        onClick={() => onChange(active + 1)}
        disabled={active === count - 1}
        aria-label={t('internal.project.nextImage')}
      >
        <ArrowRight size={17} aria-hidden="true" />
      </button>
    </div>
  )
}

export function ProjectCover({ project, title, image, onOpen, dialogId }: {
  project: Project
  title: string
  image: ProjectImage
  onOpen: () => void
  dialogId: string
}) {
  const { t } = useTranslation()

  return (
    <figure className="project-cover" data-section-art>
      <button
        className="project-cover__action"
        type="button"
        aria-label={t('internal.project.enlarge')}
        aria-haspopup="dialog"
        aria-controls={dialogId}
        onClick={onOpen}
      >
        <GalleryPicture project={project} title={title} file={image} index={0} eager />
        <span><Maximize2 size={16} aria-hidden="true" /> {t('internal.project.enlarge')}</span>
      </button>
      {image.placeholder && <figcaption>{t('internal.project.placeholder')}</figcaption>}
    </figure>
  )
}

export function ProjectGallery({ project, title, images, active, onChange, onOpen, dialogId }: GalleryProps & {
  onOpen: () => void
  dialogId: string
}) {
  const { t } = useTranslation()
  const id = useId()
  const image = images[active]
  if (!image) return null

  return (
    <section className="project-gallery" aria-labelledby={id}>
      <div className="project-gallery__heading">
        <h2 id={id}>{t('internal.project.gallery')}</h2>
        <GalleryControls active={active} count={images.length} onChange={onChange} />
      </div>
      <figure className="project-cover project-cover--gallery">
        <button
          className="project-cover__action"
          type="button"
          aria-label={t('internal.project.enlarge')}
          aria-haspopup="dialog"
          aria-controls={dialogId}
          onClick={onOpen}
        >
          <GalleryPicture project={project} title={title} file={image} index={active} />
          <span><Maximize2 size={16} aria-hidden="true" /> {t('internal.project.enlarge')}</span>
        </button>
        {image.placeholder && <figcaption>{t('internal.project.placeholder')}</figcaption>}
      </figure>
      <div className="project-gallery__thumbs" role="group" aria-label={t('internal.project.gallery')}>
        {images.map((item, index) => (
          <button
            key={item.file}
            className="project-gallery__thumb"
            type="button"
            aria-label={t('internal.project.chooseImage', { index: index + 1 })}
            aria-pressed={index === active}
            onClick={() => onChange(index)}
          >
            <GalleryPicture project={project} title={title} file={item} index={index} />
          </button>
        ))}
      </div>
    </section>
  )
}

export function ProjectLightbox({ project, title, images, active, onChange, id, open, onDismiss }: GalleryProps & {
  id: string
  open: boolean
  onDismiss: () => void
}) {
  const { t } = useTranslation()
  const image = images[active]
  if (!image) return null

  return (
    <PanelDialog
      id={id}
      open={open}
      onDismiss={onDismiss}
      title={t('internal.project.gallery')}
      closeLabel={t('internal.project.closeImage')}
      placement="center"
      onKeyDown={(event) => {
        const direction = event.key === 'ArrowLeft' ? -1 : event.key === 'ArrowRight' ? 1 : 0
        if (!direction) return
        event.preventDefault()
        onChange(active + direction)
      }}
    >
      {open && (
        <div className="project-lightbox">
          <GalleryPicture project={project} title={title} file={image} index={active} eager />
          {image.placeholder && <p className="project-lightbox__caption">{t('internal.project.placeholder')}</p>}
          <GalleryControls active={active} count={images.length} onChange={onChange} />
        </div>
      )}
    </PanelDialog>
  )
}
