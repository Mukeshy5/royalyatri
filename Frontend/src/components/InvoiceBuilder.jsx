import { useRef, useState } from 'react'
import { Download, ImagePlus, Plus, Printer, Share2, Trash2, X } from 'lucide-react'
import { getBrandLogoUrl } from '../assetLibrary.js'
import { supportWhatsAppNumber } from '../contactDetails.js'
import { siteOrigin } from '../seo/canonical.js'
import '../css/invoice-builder.css'

const companyAddress = 'Uttam Nagar East, New Delhi 110059'
const defaultLayout = {
  fontFamily: 'Inter',
  fontSize: 11,
  lineSpacing: 1.4,
  margin: 14,
  accentColor: '#245341',
  alignment: 'left',
  headerLayout: 'split',
  logoPosition: 'left',
  logoWidth: 120,
}

function createDraft() {
  return {
    documentMode: 'freeform',
    documentType: 'other',
    documentTitle: 'Untitled document',
    customerName: '',
    email: '',
    phone: '',
    customerAddress: '',
    customerGstin: '',
    invoiceDate: new Date().toISOString().slice(0, 10),
    dueDate: '',
    status: 'draft',
    taxRate: 0,
    company: {},
    layout: { ...defaultLayout },
    blocks: [],
    pages: [{ id: crypto.randomUUID(), blocks: [] }],
    customFields: [],
    notes: '',
    items: [],
  }
}

function normalizeDraft(source = {}) {
  const fresh = createDraft()
  const sourcePages = Array.isArray(source.pages) && source.pages.length
    ? source.pages
    : [{ id: crypto.randomUUID(), blocks: source.blocks || [] }]
  const pages = sourcePages.map((page) => ({
    id: page.id || crypto.randomUUID(),
    blocks: (Array.isArray(page.blocks) ? page.blocks : []).map((block, index) => ({
      ...block,
      id: block.id || crypto.randomUUID(),
      x: Number.isFinite(Number(block.x)) ? Number(block.x) : 0,
      y: Number.isFinite(Number(block.y)) ? Number(block.y) : Math.min(index * 9, 90),
      style: { ...block.style },
    })),
  }))
  return {
    ...fresh,
    ...source,
    documentMode: source.documentMode || (source._id ? 'invoice' : 'freeform'),
    documentTitle: source.documentTitle || 'Untitled document',
    layout: {
      ...defaultLayout,
      ...source.layout,
      logoWidth: Math.max(defaultLayout.logoWidth, Number(source.layout?.logoWidth) || defaultLayout.logoWidth),
    },
    blocks: pages[0].blocks,
    pages,
    customFields: source.customFields || [],
    items: source.items || [],
  }
}

function parseTableRows(content) {
  try {
    const rows = JSON.parse(content)
    if (Array.isArray(rows) && rows.length && rows.length <= 20 && rows.every((row) =>
      Array.isArray(row) && row.length > 0 && row.length <= 10 &&
      row.every((cell) => typeof cell === 'string'))) return rows
  } catch {
    return [['Invalid table JSON']]
  }
  return [['Invalid table rows']]
}

function readImage(file) {
  return new Promise((resolve, reject) => {
    if (!file || !['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) {
      reject(new Error('Choose a PNG, JPEG, or WebP image.'))
      return
    }
    if (file.size > 1024 * 1024) {
      reject(new Error('Each image must be 1 MB or smaller.'))
      return
    }
    const reader = new FileReader()
    reader.onload = () => typeof reader.result === 'string'
      ? resolve(reader.result)
      : reject(new Error('The selected image could not be read.'))
    reader.onerror = () => reject(new Error('The selected image could not be read.'))
    reader.readAsDataURL(file)
  })
}

function DocumentPage({
  draft, paperRef, canvasRef, blockRefs, editable, onSelectBlock, onUpdateBlock,
  onCreateText, onDragStart, onMoveBlock, showHeader = true,
}) {
  const style = {
    '--invoice-accent': draft.layout.accentColor,
    '--invoice-font': draft.layout.fontFamily,
    '--invoice-size': draft.layout.fontSize + 'pt',
    '--invoice-leading': draft.layout.lineSpacing,
    '--invoice-margin': draft.layout.margin + 'mm',
    '--invoice-align': draft.layout.alignment,
    '--invoice-logo-width': (draft.layout.logoWidth || defaultLayout.logoWidth) + 'px',
    '--invoice-content-top': showHeader
      ? 'calc(var(--invoice-margin) + var(--invoice-logo-width, 120px) + 24px)'
      : 'var(--invoice-margin)',
  }

  function addTextAtPoint(event) {
    if (!editable || event.target.closest('.invoice-document-block') || event.target.closest('.invoice-paper-header')) return
    const canvas = canvasRef.current
    if (!canvas) return
    const rect = canvas.getBoundingClientRect()
    const x = Math.max(0, Math.min(100, ((event.clientX - rect.left) / rect.width) * 100))
    const y = Math.max(0, Math.min(100, ((event.clientY - rect.top) / rect.height) * 100))
    onCreateText(x, y)
  }

  return (
    <article className="invoice-paper" style={style} ref={paperRef} onClick={addTextAtPoint}>
      {showHeader && <header className="invoice-paper-header">
        <img src={getBrandLogoUrl()} alt="Royal Yatri logo" />
        <div>
          <strong>ROYAL YATRI</strong>
          <span>Phone: {supportWhatsAppNumber}</span>
          <span>{companyAddress}</span>
          <a href={siteOrigin}>{siteOrigin}</a>
        </div>
      </header>}
      {!draft.blocks.length && <div className="invoice-paper-empty">Your page is blank. Add text, a table, or an image to start designing.</div>}
      <section className="invoice-document-blocks" ref={canvasRef}>
        {draft.blocks.map((block) => {
          const blockStyle = {
            fontFamily: block.style?.fontFamily || draft.layout.fontFamily,
            fontSize: (block.style?.fontSize || 12) + 'pt',
            color: block.style?.color || '#24382d',
            textAlign: block.style?.alignment || 'left',
            fontWeight: block.style?.bold ? 700 : 400,
            fontStyle: block.style?.italic ? 'italic' : 'normal',
            textDecoration: block.style?.underline ? 'underline' : 'none',
            lineHeight: block.style?.lineSpacing || draft.layout.lineSpacing,
            left: block.x + '%',
            top: block.y + '%',
            width: ['table', 'divider'].includes(block.type)
              ? (block.width || 70) + '%' : (block.width || 260) + 'px',
          }
          const textStyle = { ...blockStyle, position: 'static', left: 'auto', top: 'auto', width: '100%' }
          return <div key={block.id} className={'invoice-document-block block-' + block.type}
            onClick={() => editable && onSelectBlock(block.id)}
            onKeyDown={(event) => {
              if (editable && event.target === event.currentTarget &&
                (event.key === 'Enter' || event.key === ' ')) {
                event.preventDefault()
                onSelectBlock(block.id)
              }
            }}
            role={editable ? 'group' : undefined} tabIndex={editable ? 0 : undefined} style={blockStyle}>
            {block.type === 'divider' ? <hr style={{ borderColor: draft.layout.accentColor }} />
              : ['image', 'signature', 'stamp'].includes(block.type)
                ? (block.imageDataUrl
                  ? <img src={block.imageDataUrl} alt={block.label || block.type} style={{ width: block.imageWidth + '%' }} />
                  : <span className="invoice-block-placeholder">{block.label || 'Image'} — upload an image in element settings</span>)
                : block.type === 'field'
                  ? <><small>{block.label || 'Custom field'}</small><span>{block.content}</span></>
                  : block.type === 'table'
                    ? <table className="invoice-extra-table"><tbody>{parseTableRows(block.content || '[["Table"]]').map((row, rowIndex) =>
                      <tr key={rowIndex}>{row.map((cell, cellIndex) => <td key={cellIndex}>{cell}</td>)}</tr>)}</tbody></table>
                    : editable
                      ? <textarea ref={(element) => {
                        if (element) blockRefs.current.set(block.id, element)
                        else blockRefs.current.delete(block.id)
                      }} aria-label="Text on page" value={block.content}
                      placeholder="Type here…" onChange={(event) => onUpdateBlock(block.id, { content: event.target.value })}
                      onFocus={() => onSelectBlock(block.id)} style={textStyle} />
                      : <div>{block.content}</div>}
            {editable && <button type="button" className="invoice-block-handle" draggable
              aria-label="Move text or element" title="Drag to move"
              onClick={(event) => { event.stopPropagation(); onSelectBlock(block.id) }}
              onDragStart={(event) => {
                event.stopPropagation()
                event.dataTransfer.effectAllowed = 'move'
                event.dataTransfer.setData('text/plain', block.id)
                onDragStart(block.id)
              }}
              onDragEnd={(event) => {
                const rect = canvasRef.current.getBoundingClientRect()
                const x = Math.max(0, Math.min(100, ((event.clientX - rect.left) / rect.width) * 100))
                const y = Math.max(0, Math.min(100, ((event.clientY - rect.top) / rect.height) * 100))
                onMoveBlock(block.id, x, y)
              }}>↕</button>}
          </div>
        })}
      </section>
    </article>
  )
}

async function createPreviewPdf(element, fileName) {
  const [{ jsPDF }, { default: html2canvas }] = await Promise.all([import('jspdf'), import('html2canvas')])
  const pdf = new jsPDF({ unit: 'mm', format: 'a4', compress: true })
  let pageCount = 0
  for (const pageElement of (Array.isArray(element) ? element : [element])) {
    const canvas = await html2canvas(pageElement, {
      scale: 2,
      useCORS: true,
      backgroundColor: '#ffffff',
      windowWidth: 794,
      ignoreElements: (elementToIgnore) => elementToIgnore.classList?.contains('invoice-paper-empty') ||
        elementToIgnore.classList?.contains('invoice-block-handle'),
    })
    const pagePixelHeight = canvas.width * 297 / 210
    for (let top = 0; top < canvas.height; top += pagePixelHeight) {
      if (pageCount) pdf.addPage()
      const height = Math.min(pagePixelHeight, canvas.height - top)
      const slice = document.createElement('canvas')
      slice.width = canvas.width
      slice.height = height
      slice.getContext('2d').drawImage(canvas, 0, top, canvas.width, height, 0, 0, canvas.width, height)
      pdf.addImage(slice.toDataURL('image/jpeg', 0.96), 'JPEG', 0, 0, 210, height * 210 / canvas.width, undefined, 'FAST')
      pageCount += 1
    }
  }
  return { pdf, fileName }
}

export default function InvoiceBuilder({ initialDraft, apiRequest, onClose, onSaved, readOnly = false }) {
  const [draft, setDraft] = useState(() => normalizeDraft(initialDraft))
  const [activePageIndex, setActivePageIndex] = useState(0)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')
  const [selectedBlockId, setSelectedBlockId] = useState(
    initialDraft.pages?.[0]?.blocks?.[0]?.id || initialDraft.blocks?.[0]?.id || '',
  )
  const paperRef = useRef(null)
  const pdfPageRefs = useRef([])
  const canvasRef = useRef(null)
  const blockRefs = useRef(new Map())
  const draggedBlockRef = useRef(null)
  const selectedBlock = draft.blocks.find((block) => block.id === selectedBlockId) || draft.blocks[0]

  function updateDraft(key, value) {
    if (key === 'blocks') {
      setDraft((current) => ({
        ...current,
        blocks: value,
        pages: current.pages.map((page, index) =>
          index === activePageIndex ? { ...page, blocks: value } : page),
      }))
      return
    }
    setDraft((current) => ({ ...current, [key]: value }))
  }

  function selectPage(index) {
    if (index < 0 || index >= draft.pages.length || index === activePageIndex) return
    setDraft((current) => ({ ...current, blocks: current.pages[index].blocks }))
    setActivePageIndex(index)
    setSelectedBlockId('')
  }

  function addPage() {
    const page = { id: crypto.randomUUID(), blocks: [] }
    setDraft((current) => ({ ...current, blocks: [], pages: [...current.pages, page] }))
    setActivePageIndex(draft.pages.length)
    setSelectedBlockId('')
  }

  function updateLayout(key, value) {
    setDraft((current) => ({ ...current, layout: { ...current.layout, [key]: value } }))
  }

  function updateBlock(id, changes) {
    setDraft((current) => {
      const blocks = current.blocks.map((block) =>
        block.id === id ? { ...block, ...changes } : block)
      return {
        ...current,
        blocks,
        pages: current.pages.map((page, index) =>
          index === activePageIndex ? { ...page, blocks } : page),
      }
    })
  }

  function updateBlockStyle(changes) {
    if (!selectedBlock) return
    updateBlock(selectedBlock.id, { style: { ...selectedBlock.style, ...changes } })
  }

  function addBlock(type, label = type, position) {
    const block = {
      id: crypto.randomUUID(),
      type,
      label,
      content: type === 'table' ? '[["Column 1","Column 2"],["",""]]' : '',
      imageDataUrl: '',
      imageWidth: type === 'image' ? 100 : 40,
      x: position?.x ?? 0,
      y: position?.y ?? Math.min(draft.blocks.length * 9, 90),
      width: ['table', 'divider'].includes(type) ? 70 : 260,
      style: {},
    }
    updateDraft('blocks', [...draft.blocks, block])
    setSelectedBlockId(block.id)
    if (type === 'text') requestAnimationFrame(() => blockRefs.current.get(block.id)?.focus())
  }

  async function saveDocument(event) {
    event.preventDefault()
    setSaving(true)
    setMessage('')
    try {
      const payload = {
        ...draft,
        documentMode: draft.documentMode === 'invoice' ? 'invoice' : 'freeform',
        customerName: draft.documentMode === 'invoice' ? draft.customerName : '',
        items: draft.documentMode === 'invoice' ? draft.items : [],
        blocks: draft.pages[0]?.blocks || [],
      }
      const editing = Boolean(draft._id)
      await apiRequest(editing ? '/admin/invoices/' + draft._id : '/admin/invoices', {
        method: editing ? 'PUT' : 'POST',
        body: JSON.stringify(payload),
      })
      await onSaved()
      onClose()
    } catch (error) {
      setMessage(error.message || 'The document could not be saved.')
    } finally {
      setSaving(false)
    }
  }

  async function exportPdf(share = false) {
    const pages = pdfPageRefs.current.filter(Boolean)
    if (!pages.length) return
    setSaving(true)
    setMessage('')
    try {
      const safeName = (draft.documentTitle || 'document').replace(/[^a-zA-Z0-9_-]/g, '-')
      const { pdf } = await createPreviewPdf(pages, 'Royal-Yatri-' + safeName + '.pdf')
      const fileName = 'Royal-Yatri-' + safeName + '.pdf'
      if (share && typeof File === 'function') {
        const file = new File([pdf.output('blob')], fileName, { type: 'application/pdf' })
        if (typeof navigator.share === 'function' && typeof navigator.canShare === 'function' && navigator.canShare({ files: [file] })) {
          await navigator.share({ files: [file], title: draft.documentTitle, text: 'Document from Royal Yatri' })
          setMessage('Document shared.')
          return
        }
      }
      pdf.save(fileName)
      setMessage(share ? 'PDF downloaded. Attach it to WhatsApp or email to share.' : 'PDF downloaded.')
    } catch (error) {
      if (error.name !== 'AbortError') setMessage(error.message || 'The PDF could not be created.')
    } finally {
      setSaving(false)
    }
  }

  const addButtons = [
    ['text', 'Text'],
    ['table', 'Table'],
    ['image', 'Image'],
    ['image', 'Logo'],
    ['signature', 'Signature'],
    ['stamp', 'Stamp'],
    ['field', 'Custom field'],
    ['divider', 'Divider'],
  ]

  return (
    <div className="invoice-builder-backdrop" onMouseDown={(event) => {
      if (event.target === event.currentTarget && !saving) onClose()
    }}>
      <form className="invoice-builder" aria-label="Blank document editor"
        onSubmit={readOnly ? (event) => event.preventDefault() : saveDocument}>
        <header className="invoice-builder-topbar">
          <div className="invoice-document-name">
            <span className="admin-eyebrow">ROYAL YATRI / DOCUMENT STUDIO</span>
            {readOnly
              ? <h1>{draft.documentTitle || 'Document preview'}</h1>
              : <input aria-label="Document name" value={draft.documentTitle} maxLength="80"
                onChange={(event) => updateDraft('documentTitle', event.target.value)} />}
          </div>
          <div className="invoice-builder-actions">
            {readOnly && <button type="button" className="admin-button admin-button-light" onClick={() => window.print()}><Printer size={15} /> Print</button>}
            <button type="button" className="admin-button admin-button-light" onClick={() => exportPdf(false)} disabled={saving}><Download size={15} /> Save PDF</button>
            <button type="button" className="admin-button admin-button-light" onClick={() => exportPdf(true)} disabled={saving}><Share2 size={15} /> Share</button>
            {!readOnly && <button type="submit" className="admin-button admin-button-primary" disabled={saving}>{saving ? 'Saving…' : 'Save document'}</button>}
            <button type="button" className="admin-icon-button" aria-label="Close editor" onClick={onClose}><X size={18} /></button>
          </div>
        </header>
        {message && <p className="invoice-builder-message" role="status">{message}</p>}

        {!readOnly && <div className="invoice-format-toolbar">
          <div className="invoice-add-blocks" aria-label="Add elements">
            {addButtons.map(([type, label]) =>
              <button type="button" key={label} onClick={() => addBlock(type, label)}><Plus size={13} /> {label}</button>)}
          </div>
          <span className="invoice-toolbar-divider" />
          <label>Font<select value={selectedBlock?.style?.fontFamily || draft.layout.fontFamily}
            onChange={(event) => selectedBlock ? updateBlockStyle({ fontFamily: event.target.value }) : updateLayout('fontFamily', event.target.value)}>
            <option>Inter</option><option>Arial</option><option>Georgia</option><option>Times New Roman</option>
          </select></label>
          <label>Size<input type="number" min="8" max="36" value={selectedBlock?.style?.fontSize || draft.layout.fontSize}
            onChange={(event) => selectedBlock ? updateBlockStyle({ fontSize: Number(event.target.value) }) : updateLayout('fontSize', Number(event.target.value))} /></label>
          <label>Color<input type="color" value={selectedBlock?.style?.color || draft.layout.accentColor}
            onChange={(event) => selectedBlock ? updateBlockStyle({ color: event.target.value }) : updateLayout('accentColor', event.target.value)} /></label>
          <button type="button" aria-label="Bold" aria-pressed={Boolean(selectedBlock?.style?.bold)}
            onClick={() => selectedBlock && updateBlockStyle({ bold: !selectedBlock.style?.bold })}><strong>B</strong></button>
          <button type="button" aria-label="Italic" aria-pressed={Boolean(selectedBlock?.style?.italic)}
            onClick={() => selectedBlock && updateBlockStyle({ italic: !selectedBlock.style?.italic })}><em>I</em></button>
          <button type="button" aria-label="Underline" aria-pressed={Boolean(selectedBlock?.style?.underline)}
            onClick={() => selectedBlock && updateBlockStyle({ underline: !selectedBlock.style?.underline })}><u>U</u></button>
          <label>Align<select value={selectedBlock?.style?.alignment || draft.layout.alignment}
            onChange={(event) => selectedBlock ? updateBlockStyle({ alignment: event.target.value }) : updateLayout('alignment', event.target.value)}>
            <option>left</option><option>center</option><option>right</option><option>justify</option>
          </select></label>
          <label>Spacing<input type="number" min="1" max="2.5" step=".1" value={selectedBlock?.style?.lineSpacing || draft.layout.lineSpacing}
            onChange={(event) => selectedBlock ? updateBlockStyle({ lineSpacing: Number(event.target.value) }) : updateLayout('lineSpacing', Number(event.target.value))} /></label>
          <label>Margins<input type="number" min="8" max="30" value={draft.layout.margin}
            onChange={(event) => updateLayout('margin', Number(event.target.value))} /></label>
        </div>}

        {!readOnly && selectedBlock && <section className="invoice-element-editor" aria-label="Selected element settings">
          <strong>{selectedBlock.label || selectedBlock.type}</strong>
          {selectedBlock.type === 'table' && <label>Table data (JSON rows)<textarea rows="2" value={selectedBlock.content}
            onChange={(event) => updateBlock(selectedBlock.id, { content: event.target.value })} /></label>}
          {selectedBlock.type === 'field' && <><label>Field label<input value={selectedBlock.label}
            onChange={(event) => updateBlock(selectedBlock.id, { label: event.target.value })} /></label>
            <label>Field value<input value={selectedBlock.content} onChange={(event) => updateBlock(selectedBlock.id, { content: event.target.value })} /></label></>}
          {['image', 'signature', 'stamp'].includes(selectedBlock.type) && <>
            <label>Element label<input value={selectedBlock.label} onChange={(event) => updateBlock(selectedBlock.id, { label: event.target.value })} /></label>
            <label className="invoice-upload-button"><ImagePlus size={15} /> Upload / replace image
              <input type="file" accept="image/png,image/jpeg,image/webp" onChange={(event) => {
                readImage(event.target.files[0]).then((data) => updateBlock(selectedBlock.id, { imageDataUrl: data }))
                  .catch((error) => setMessage(error.message))
              }} />
            </label>
            <label>Image width (%)<input type="number" min="12" max="100" value={selectedBlock.imageWidth}
              onChange={(event) => updateBlock(selectedBlock.id, { imageWidth: Number(event.target.value) })} /></label>
          </>}
          {selectedBlock.type !== 'divider' && <label>Text color<input type="color" value={selectedBlock.style?.color || '#24382d'}
            onChange={(event) => updateBlockStyle({ color: event.target.value })} /></label>}
          <label>X (%)<input type="number" min="0" max="100" value={selectedBlock.x}
            onChange={(event) => updateBlock(selectedBlock.id, { x: Number(event.target.value) })} /></label>
          <label>Y (%)<input type="number" min="0" max="100" value={selectedBlock.y}
            onChange={(event) => updateBlock(selectedBlock.id, { y: Number(event.target.value) })} /></label>
          <label>Width {selectedBlock.type === 'table' || selectedBlock.type === 'divider' ? '(%)' : '(px)'}
            <input type="number" min={selectedBlock.type === 'table' || selectedBlock.type === 'divider' ? 12 : 80}
              max={selectedBlock.type === 'table' || selectedBlock.type === 'divider' ? 100 : 700}
              value={selectedBlock.width || (selectedBlock.type === 'table' ? 70 : 260)}
              onChange={(event) => updateBlock(selectedBlock.id, { width: Number(event.target.value) })} /></label>
          <button type="button" className="invoice-remove-element" onClick={() => {
            updateDraft('blocks', draft.blocks.filter((block) => block.id !== selectedBlock.id))
            setSelectedBlockId('')
          }}><Trash2 size={14} /> Remove element</button>
        </section>}

        <nav className="invoice-page-controls" aria-label="Document pages">
          <button type="button" className="admin-button admin-button-light" disabled={activePageIndex === 0}
            onClick={() => selectPage(activePageIndex - 1)}>Previous page</button>
          <span aria-live="polite">Page {activePageIndex + 1} of {draft.pages.length}</span>
          <button type="button" className="admin-button admin-button-light" disabled={activePageIndex === draft.pages.length - 1}
            onClick={() => selectPage(activePageIndex + 1)}>Next page</button>
          {!readOnly && <button type="button" className="admin-button admin-button-primary" disabled={draft.pages.length >= 50}
            onClick={addPage}><Plus size={14} /> Add page</button>}
        </nav>

        <div className="invoice-paper-scroller">
          <DocumentPage draft={draft} paperRef={paperRef} canvasRef={canvasRef} blockRefs={blockRefs}
            editable={!readOnly} onSelectBlock={setSelectedBlockId}
            onUpdateBlock={updateBlock} onCreateText={(x, y) => addBlock('text', 'Text', { x, y })}
            onDragStart={(id) => { draggedBlockRef.current = id }}
            onMoveBlock={(id, x, y) => {
              if (draggedBlockRef.current === id) updateBlock(id, { x, y })
              draggedBlockRef.current = null
            }} />
        </div>
        <div className="invoice-pdf-pages" aria-hidden="true">
          {draft.pages.map((page, index) => (
            <DocumentPage key={page.id} draft={{ ...draft, blocks: page.blocks }}
              paperRef={(element) => { pdfPageRefs.current[index] = element }}
              canvasRef={null} blockRefs={blockRefs} editable={false}
              onSelectBlock={setSelectedBlockId} onUpdateBlock={updateBlock}
              onCreateText={(x, y) => addBlock('text', 'Text', { x, y })}
              onDragStart={(id) => { draggedBlockRef.current = id }}
              onMoveBlock={(id, x, y) => updateBlock(id, { x, y })}
              showHeader={index === 0} />
          ))}
        </div>
      </form>
    </div>
  )
}
