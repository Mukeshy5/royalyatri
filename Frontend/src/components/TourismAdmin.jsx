import { useEffect, useState } from 'react'
import '../css/tourism-admin.css'

const endpoint = '/admin/tourism/pages'
const kinds = {
  destination: 'Destination', temple: 'Temple', jyotirlinga: 'Jyotirlinga', state: 'State or union territory',
  season: 'Season or month', collection: 'Collection', article: 'Travel guide', package: 'Tour package',
  'tour-collection': 'Tour package collection',
}
const emptyPage = {
  kind: 'destination', path: '', title: '', seoTitle: '', description: '', intro: '',
  sections: [['', '']], itinerary: [], faqs: [], sources: [], links: [], packages: [], gallery: [],
  published: false, index: true,
}
const fieldLimits = {
  title: 120, seoTitle: 130, description: 200, intro: 2500, breadcrumbLabel: 80, requestLabel: 60,
  path: 140, parentPath: 140, photoPath: 140, canonicalPath: 180,
}

function Input({ draft, field, label, set, multiline = false, required = false, placeholder }) {
  const props = {
    value: draft[field] ?? '', maxLength: fieldLimits[field], required, placeholder,
    onChange: (event) => set(field, event.target.value),
  }
  return <label>{label}{multiline ? <textarea rows={3} {...props} /> : <input {...props} />}</label>
}

function Pairs({ name, entries, first, second, update, addLabel, url = false }) {
  const change = (index, column, value) => update(entries.map((row, rowIndex) =>
    index !== rowIndex ? row : row.map((original, position) => position === column ? value : original)))
  return (
    <fieldset className="tourism-admin-group">
      <legend>{name}</legend>
      {entries.map(([heading, text], index) => (
        <div className="tourism-admin-row" key={index}>
          <label>{first}<input required maxLength={180} value={heading} onChange={(event) => change(index, 0, event.target.value)} /></label>
          <label>{second}
            {url ? <input type="url" required value={text} onChange={(event) => change(index, 1, event.target.value)} />
              : <textarea rows={3} required maxLength={2500} value={text} onChange={(event) => change(index, 1, event.target.value)} />}
          </label>
          <button type="button" className="admin-text-button" onClick={() => update(entries.filter((_, row) => row !== index))}>Remove</button>
        </div>
      ))}
      <button type="button" className="admin-button admin-button-light" disabled={entries.length >= 20}
        onClick={() => update([...entries, ['', '']])}>{addLabel}</button>
    </fieldset>
  )
}

async function compressPhoto(file) {
  const decoded = await createImageBitmap(file)
  const canvas = document.createElement('canvas')
  try {
    const scale = Math.min(1, 1600 / Math.max(decoded.width, decoded.height))
    canvas.width = Math.max(1, Math.round(decoded.width * scale))
    canvas.height = Math.max(1, Math.round(decoded.height * scale))
    const context = canvas.getContext('2d')
    if (!context) throw new Error('This browser could not prepare the photo.')
    context.drawImage(decoded, 0, 0, canvas.width, canvas.height)
    for (const quality of [0.86, 0.73, 0.57, 0.42]) {
      const uri = canvas.toDataURL('image/webp', quality)
      const data = uri.split(',')[1]
      if (uri.startsWith('data:image/webp;base64,') && data.length <= Math.floor(250 * 1024 / 3) * 4) {
        return { data, alt: '', width: canvas.width, height: canvas.height }
      }
    }
    throw new Error('Choose an image that can be compressed to a 250 KB WebP.')
  } finally {
    decoded.close()
  }
}

function ImageInput({ label, image, update, report, setPreparing }) {
  return <div className="tourism-admin-image">
    <label>{label}<input type="file" accept="image/jpeg,image/png,image/webp,image/avif" onChange={async (event) => {
      const file = event.target.files?.[0]
      event.target.value = ''
      if (!file) return
      setPreparing((count) => count + 1)
      try {
        if (file.size > 16 * 1024 * 1024) throw new Error('Choose a photo smaller than 16 MB.')
        update({ ...await compressPhoto(file), alt: image?.alt ?? '' })
      } catch (error) {
        report(error.message || 'The image could not be opened.')
      } finally {
        setPreparing((count) => count - 1)
      }
    }} /></label>
    {image?.data && <>
      <img src={'data:image/webp;base64,' + image.data} alt={image.alt} />
      <label>Image alt text<input required maxLength={180} value={image.alt} onChange={(event) => update({ ...image, alt: event.target.value })} /></label>
      <button type="button" className="admin-text-button" onClick={() => update(null)}>Remove image</button>
    </>}
  </div>
}

const pathLines = (value) => value.split(/\r?\n/).map((line) => line.trim()).filter(Boolean)
const endpointFor = (id) => endpoint + '/' + encodeURIComponent(id)

export default function TourismAdmin({ apiRequest }) {
  const [pages, setPages] = useState([])
  const [draft, setDraft] = useState(null)
  const [query, setQuery] = useState('')
  const [kind, setKind] = useState('')
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [preparing, setPreparing] = useState(0)

  useEffect(() => {
    let active = true
    apiRequest(endpoint)
      .then(({ data }) => { if (active) setPages(data) })
      .catch((failure) => { if (active) setError(failure.message) })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [apiRequest])

  const set = (field, value) => setDraft((current) => ({ ...current, [field]: value }))
  function open(page) {
    setError('')
    setNotice('')
    setDraft({ ...page, linkLines: page.links.join('\n'), packageLines: page.packages.join('\n'),
      catalogueLines: (page.catalogueIds ?? []).join('\n') })
  }
  async function edit(id) {
    setBusy(true)
    setError('')
    try {
      const { data } = await apiRequest(endpointFor(id))
      open(data)
    } catch (failure) {
      setError(failure.message)
    } finally {
      setBusy(false)
    }
  }
  async function save(event) {
    event.preventDefault()
    setError('')
    setNotice('')
    setBusy(true)
    try {
      const { _id, linkLines, packageLines, catalogueLines, ...fields } = draft
      const { data } = await apiRequest(_id ? endpointFor(_id) : endpoint, {
        method: _id ? 'PUT' : 'POST',
        body: JSON.stringify({ ...fields, links: pathLines(linkLines), packages: pathLines(packageLines), catalogueIds: pathLines(catalogueLines) }),
      })
      const { path, title, kind, published, index, updatedAt } = data
      setPages((current) => [...current.filter((page) => page._id !== data._id),
        { _id: data._id, path, title, kind, published, index, updatedAt }].sort((first, second) => first.title.localeCompare(second.title)))
      open(data)
      setNotice('Saved to MongoDB. The next public build from the CMS will include this change.')
    } catch (failure) {
      setError(failure.message)
    } finally {
      setBusy(false)
    }
  }

  const matches = pages.filter((page) => (!kind || page.kind === kind) &&
    (page.title + ' ' + page.path).toLowerCase().includes(query.trim().toLowerCase()))
  const photoProps = { report: setError, setPreparing }
  return (
    <section className="admin-table-card tourism-admin">
      <div className="admin-table-toolbar">
        <div><h2>Tourism SEO pages</h2><span>{pages.length} pages in MongoDB</span></div>
        <button className="admin-button admin-button-primary" type="button" disabled={busy || preparing > 0} onClick={() => open(emptyPage)}>Create page</button>
      </div>
      {(error || notice) && <p className={'admin-alert ' + (error ? 'admin-alert-error' : 'admin-alert-success')} role={error ? 'alert' : 'status'}>{error || notice}</p>}
      <div className="tourism-admin-layout">
        <aside className="tourism-admin-list">
          <label>Search pages<input type="search" value={query} onChange={(event) => setQuery(event.target.value)} /></label>
          <label>Page type<select value={kind} onChange={(event) => setKind(event.target.value)}>
            <option value="">All page types</option>
            {Object.entries(kinds).map(([value, label]) => <option value={value} key={value}>{label}</option>)}
          </select></label>
          {loading ? <p>Loading tourism pages…</p> : matches.length === 0 ? <p>No matching pages.</p> :
            <ul>{matches.map((page) => <li key={page._id}>
              <button type="button" disabled={busy || preparing > 0} aria-current={draft?._id === page._id ? 'true' : undefined} onClick={() => edit(page._id)}>
                <strong>{page.title}</strong><span>{page.path}</span>
                <small>{page.published ? page.index ? 'Published' : 'Published · noindex' : 'Draft'}</small>
              </button>
            </li>)}</ul>}
        </aside>
        {draft && <form onSubmit={save} className="tourism-admin-form">
          <fieldset className="tourism-admin-edit" disabled={busy}>
            <div className="tourism-admin-fields">
              <label>Page type<select value={draft.kind} onChange={(event) => set('kind', event.target.value)}>
                {Object.entries(kinds).map(([value, label]) => <option value={value} key={value}>{label}</option>)}
              </select></label>
              {draft.kind === 'tour-collection' && <label>Package directory group<select value={draft.tourGroup ?? 'popular'}
                onChange={(event) => set('tourGroup', event.target.value)}>
                <option value="popular">Popular destinations</option><option value="state">State tours</option>
                <option value="pilgrimage">Pilgrimage destinations</option><option value="style">Travel styles</option>
              </select></label>}
              <Input draft={draft} set={set} field="path" label="URL path" placeholder="/destinations/example" required />
              <Input draft={draft} set={set} field="title" label="Page name and H1" required />
              <Input draft={draft} set={set} field="seoTitle" label="SEO title" />
              <Input draft={draft} set={set} field="description" label="Meta description" multiline required />
              <Input draft={draft} set={set} field="intro" label="Introduction" multiline required />
              <Input draft={draft} set={set} field="breadcrumbLabel" label="Breadcrumb label" />
              <Input draft={draft} set={set} field="parentPath" label="Breadcrumb parent path" />
              <Input draft={draft} set={set} field="canonicalPath" label="Canonical URL or page path" placeholder="Defaults to this page" />
              <Input draft={draft} set={set} field="requestLabel" label="Enquiry button label" />
              <label>Directory content<select value={draft.directoryGroup ?? ''} onChange={(event) => set('directoryGroup', event.target.value)}>
                <option value="">No automatic directory</option><option value="india">States and seasons</option>
                <option value="destination">Pilgrimage destinations</option><option value="temple">Temples</option>
                <option value="jyotirlinga">Jyotirlingas</option>
              </select></label>
              <Input draft={draft} set={set} field="photoPath" label="Existing photo source path" />
              <label className="tourism-checkbox"><input type="checkbox" checked={Boolean(draft.photoContext)}
                onChange={(event) => set('photoContext', event.target.checked)} />Label inherited photo as regional context</label>
            </div>
            <Pairs name="Content sections" entries={draft.sections} first="Heading" second="Text" update={(value) => set('sections', value)} addLabel="Add section" />
            <Pairs name="Suggested itinerary" entries={draft.itinerary} first="Stage" second="Details" update={(value) => set('itinerary', value)} addLabel="Add stage" />
            <Pairs name="Frequently asked questions" entries={draft.faqs} first="Question" second="Answer" update={(value) => set('faqs', value)} addLabel="Add FAQ" />
            <Pairs name="Official sources" entries={draft.sources} first="Source name" second="HTTPS link" update={(value) => set('sources', value)} addLabel="Add source" url />
            <div className="tourism-admin-fields">
              <label>Related page paths, one per line<textarea rows={4} value={draft.linkLines} onChange={(event) => set('linkLines', event.target.value)} /></label>
              <label>Tour package paths, one per line<textarea rows={4} value={draft.packageLines} onChange={(event) => set('packageLines', event.target.value)} /></label>
              {draft.kind === 'tour-collection' && <label>Live catalogue IDs, one per line
                <textarea rows={3} value={draft.catalogueLines} onChange={(event) => set('catalogueLines', event.target.value)} />
              </label>}
            </div>
            <fieldset className="tourism-admin-group">
              <legend>Hero and gallery photos</legend>
              <ImageInput {...photoProps} label="Upload hero photo" image={draft.hero} update={(value) => set('hero', value)} />
              {Array.from({ length: Math.min(3, draft.gallery.length + 1) }, (_, index) =>
                <ImageInput {...photoProps} label={'Gallery photo ' + (index + 1)} image={draft.gallery[index]} key={index}
                  update={(value) => setDraft((current) => {
                    const gallery = [...current.gallery]
                    if (value) gallery[index] = value
                    else gallery.splice(index, 1)
                    return { ...current, gallery }
                  })} />)}
            </fieldset>
            {draft.aliases?.length > 0 && <p>Previous URLs: {draft.aliases.join(', ')}</p>}
            <div className="tourism-admin-fields">
              <label className="tourism-checkbox"><input type="checkbox" checked={draft.published}
                onChange={(event) => set('published', event.target.checked)} />Published in CMS</label>
              <label className="tourism-checkbox"><input type="checkbox" checked={draft.index}
                onChange={(event) => set('index', event.target.checked)} />Allow search engine indexing</label>
            </div>
            <button className="admin-button admin-button-primary" type="submit" disabled={preparing > 0}>{busy ? 'Saving…' : 'Save page'}</button>
          </fieldset>
        </form>}
      </div>
    </section>
  )
}
