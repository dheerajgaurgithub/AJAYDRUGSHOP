import { X, Inbox, ChevronLeft, ChevronRight } from 'lucide-react'
import { initials } from '../../utils/format'

export const PageHeader = ({ title, subtitle, actions }) => (
  <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
    <div>
      <h1 className="text-2xl font-black tracking-tight text-[#202725] md:text-3xl">{title}</h1>
      {subtitle && <p className="mt-1 text-sm text-[#77716d]">{subtitle}</p>}
    </div>
    {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
  </div>
)

export const Card = ({ children, className = '', hover = false }) => (
  <div className={`glass rounded-2xl p-5 ${hover ? 'card-hover' : ''} ${className}`}>{children}</div>
)

export const Badge = ({ tone = 'slate', children }) => <span className={`badge badge-${tone}`}>{children}</span>

export const Field = ({ label, error, children, className = '' }) => (
  <label className={`block ${className}`}>
    {label && <span className="label">{label}</span>}
    {children}
    {error && <span className="mt-1 block text-xs font-semibold text-red-600">{error}</span>}
  </label>
)

export const Input = (props) => <input {...props} className={`input ${props.className || ''}`} />
export const Select = ({ children, ...props }) => <select {...props} className={`input ${props.className || ''}`}>{children}</select>
export const Textarea = (props) => <textarea {...props} className={`input min-h-24 ${props.className || ''}`} />
export const Check = ({ label, checked, onChange, className = '' }) => (
  <label className={`flex items-center gap-3 rounded-2xl border border-[#e5dcd6] bg-white px-4 py-3 text-sm font-bold text-[#202725] ${className}`}>
    <input type="checkbox" checked={checked} onChange={(event) => onChange(event.target.checked)} className="h-4 w-4 rounded border-[#e5dcd6] text-[#234e4b]" />
    {label}
  </label>
)

export const Modal = ({ open, onClose, title, children, wide = false }) => {
  if (!open) return null
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/45 p-4 backdrop-blur-sm" onClick={onClose}>
      <div
        className={`glass max-h-[90vh] w-full overflow-y-auto rounded-3xl p-6 scrollbar-thin ${wide ? 'max-w-4xl' : 'max-w-2xl'}`}
        onClick={(event) => event.stopPropagation()}
      >
        <div className="mb-5 flex items-center justify-between gap-4">
          <h3 className="text-xl font-black text-[#202725]">{title}</h3>
          <button type="button" onClick={onClose} className="rounded-xl bg-[#f3ece9] p-2 text-[#77716d] transition hover:bg-[#e5dcd6]">
            <X size={18} />
          </button>
        </div>
        {children}
      </div>
    </div>
  )
}

export const ConfirmDialog = ({ open, onClose, onConfirm, title = 'Are you sure?', message = 'This action cannot be undone.', confirmLabel = 'Confirm', danger = true }) => (
  <Modal open={open} onClose={onClose} title={title}>
    <p className="text-sm text-slate-600">{message}</p>
    <div className="mt-6 flex justify-end gap-2">
      <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
      <button type="button" className={`btn ${danger ? 'btn-danger' : 'btn-primary'}`} onClick={onConfirm}>{confirmLabel}</button>
    </div>
  </Modal>
)

export const EmptyState = ({ title = 'Nothing here yet', message = 'There is no data to display.', action }) => (
  <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#e5dcd6] bg-white/60 px-6 py-12 text-center">
    <div className="mb-3 rounded-2xl bg-[#f3ece9] p-4 text-[#ec6745]"><Inbox size={28} /></div>
    <h3 className="font-bold text-[#202725]">{title}</h3>
    <p className="mt-1 max-w-md text-sm text-[#77716d]">{message}</p>
    {action && <div className="mt-4">{action}</div>}
  </div>
)

export const Avatar = ({ name = '', image = '', className = 'h-11 w-11' }) => (
  <div className={`${className} flex shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-br from-[#234e4b] to-[#ec6745] font-black text-white`}>
    {image ? <img src={image} alt={name} className="h-full w-full object-cover" /> : initials(name)}
  </div>
)

export const Pagination = ({ page, pageSize, total, onPage }) => {
  const pages = Math.max(1, Math.ceil(total / pageSize))
  if (pages <= 1) return null
  return (
    <div className="mt-4 flex items-center justify-between text-sm text-slate-500">
      <span>Page {page} of {pages} · {total} records</span>
      <div className="flex gap-2">
        <button type="button" className="btn btn-secondary !px-3 !py-2" disabled={page <= 1} onClick={() => onPage(page - 1)}><ChevronLeft size={16} /></button>
        <button type="button" className="btn btn-secondary !px-3 !py-2" disabled={page >= pages} onClick={() => onPage(page + 1)}><ChevronRight size={16} /></button>
      </div>
    </div>
  )
}

export const SearchInput = ({ value, onChange, placeholder = 'Search...', className = '' }) => (
  <div className={`relative ${className}`}>
    <input value={value} onChange={(event) => onChange(event.target.value)} placeholder={placeholder} className="input" style={{ paddingLeft: '2.5rem' }} />
    <svg className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
  </div>
)
