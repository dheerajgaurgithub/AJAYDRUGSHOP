import { useState } from 'react'
import { Edit3, Globe, ImageIcon, Plus, Trash2 } from 'lucide-react'
import toast from 'react-hot-toast'
import { useShop } from '../context/ShopContext'
import { PageHeader, Card, Badge, Field, Input, Textarea, Select, Modal, Check } from '../components/common/ui'
import { titleCase } from '../utils/format'

// Shared styling
const primaryBtn =
  'inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white shadow-md shadow-emerald-600/20 transition hover:bg-emerald-700 focus:outline-none focus-visible:ring-4 focus-visible:ring-emerald-500/30'
const secondaryBtn =
  'inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 focus:outline-none focus-visible:ring-4 focus-visible:ring-slate-300/40'
const cardClass = 'rounded-3xl border border-slate-200/70 bg-white shadow-sm'
const sectionTitle = 'flex items-center gap-2.5 text-lg font-extrabold text-slate-900'
const iconBadge = 'flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600'
const th = 'whitespace-nowrap px-4 py-3 text-left text-xs font-semibold text-slate-500'
const td = 'px-4 py-3.5 align-middle text-sm text-slate-700'
const checkRow =
  'flex cursor-pointer items-center justify-between rounded-2xl border border-slate-200 bg-slate-50/60 px-4 py-3 text-sm font-semibold text-slate-700 transition hover:border-emerald-300 hover:bg-emerald-50/50'
const checkbox = 'h-4 w-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500'

export default function WebsiteManagement() {
  const { state, updateWebsite } = useShop()
  const website = state.website
  const [bannerOpen, setBannerOpen] = useState(false)
  const [editingBanner, setEditingBanner] = useState(null)
  const [bannerForm, setBannerForm] = useState({ title: '', subtitle: '', image: '', status: 'active', order: 1 })

  const saveHero = (event) => {
    event.preventDefault()
    updateWebsite({ hero: { ...website.hero, title: event.target.heroTitle.value, subtitle: event.target.heroSubtitle.value, badge: event.target.heroBadge.value, primaryCta: event.target.primaryCta.value, secondaryCta: event.target.secondaryCta.value } })
    toast.success('Hero content updated.')
  }

  const saveAnnouncement = (event) => {
    event.preventDefault()
    updateWebsite({ announcement: event.target.announcement.value })
    toast.success('Announcement updated.')
  }

  const openBanner = (banner = null) => {
    setEditingBanner(banner)
    setBannerForm(banner ? { title: banner.title, subtitle: banner.subtitle, image: banner.image, status: banner.status, order: banner.order } : { title: '', subtitle: '', image: '', status: 'active', order: website.banners.length + 1 })
    setBannerOpen(true)
  }

  const saveBanner = (event) => {
    event.preventDefault()
    const banners = editingBanner
      ? website.banners.map((banner) => (banner.id === editingBanner.id ? { ...banner, ...bannerForm } : banner))
      : [{ id: `banner_${Date.now()}`, ...bannerForm }, ...website.banners]
    updateWebsite({ banners })
    toast.success(editingBanner ? 'Banner updated.' : 'Banner added.')
    setBannerOpen(false)
  }

  const deleteBanner = (id) => {
    updateWebsite({ banners: website.banners.filter((banner) => banner.id !== id) })
    toast.success('Banner removed.')
  }

  const toggleFeatured = (productId) => {
    const featuredProductIds = website.featuredProductIds.includes(productId)
      ? website.featuredProductIds.filter((id) => id !== productId)
      : [...website.featuredProductIds, productId]
    updateWebsite({ featuredProductIds })
  }

  const togglePopularCategory = (categoryId) => {
    const popularCategoryIds = website.popularCategoryIds.includes(categoryId)
      ? website.popularCategoryIds.filter((id) => id !== categoryId)
      : [...website.popularCategoryIds, categoryId]
    updateWebsite({ popularCategoryIds })
  }

  return (
    <div className="space-y-6">
      <PageHeader title="Website Management" subtitle="Control customer-facing homepage content. Production changes will sync through the shared backend API." />

      <div className="grid gap-6 xl:grid-cols-2">
        <Card className={`${cardClass} h-fit`}>
          <h3 className={`mb-5 ${sectionTitle}`}><span className={iconBadge}><Globe size={17} /></span> Announcement Bar</h3>
          <form onSubmit={saveAnnouncement} className="space-y-4">
            <Field label="Announcement text"><Textarea name="announcement" defaultValue={website.announcement} /></Field>
            <Check label="Show announcement bar" checked={website.showAnnouncement} onChange={(value) => updateWebsite({ showAnnouncement: value })} />
            <button className={primaryBtn} type="submit">Save Announcement</button>
          </form>
        </Card>

        <Card className={cardClass}>
          <h3 className={`mb-5 ${sectionTitle}`}><span className={iconBadge}><ImageIcon size={17} /></span> Hero Banner</h3>
          <form onSubmit={saveHero} className="grid gap-4 md:grid-cols-2">
            <Field label="Title" className="md:col-span-2"><Input name="heroTitle" defaultValue={website.hero.title} /></Field>
            <Field label="Subtitle" className="md:col-span-2"><Textarea name="heroSubtitle" defaultValue={website.hero.subtitle} /></Field>
            <Field label="Badge"><Input name="heroBadge" defaultValue={website.hero.badge} /></Field>
            <Field label="Theme"><Select name="heroTheme" defaultValue={website.hero.theme} onChange={(e) => updateWebsite({ hero: { ...website.hero, theme: e.target.value } })}><option value="medical-blue">Medical Blue</option><option value="mint">Mint</option><option value="sunset">Sunset</option></Select></Field>
            <Field label="Primary CTA"><Input name="primaryCta" defaultValue={website.hero.primaryCta} /></Field>
            <Field label="Secondary CTA"><Input name="secondaryCta" defaultValue={website.hero.secondaryCta} /></Field>
            <Check label="Show hero section" checked={website.showHero} onChange={(value) => updateWebsite({ showHero: value })} className="md:col-span-2" />
            <button className={`${primaryBtn} md:col-span-2`} type="submit">Save Hero</button>
          </form>
        </Card>
      </div>

      {/* Banners */}
      <Card className={`${cardClass} overflow-hidden !p-0`}>
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
          <div>
            <h3 className="text-lg font-extrabold text-slate-900">Promotional Banners</h3>
            <p className="text-xs text-slate-500">Ordered cards shown on the customer homepage.</p>
          </div>
          <button type="button" className={`${primaryBtn} !py-2 text-sm`} onClick={() => openBanner()}><Plus size={16} /> Add Banner</button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[800px] border-collapse">
            <thead className="border-b border-slate-200 bg-slate-50/80">
              <tr>
                <th className={th}>Banner</th>
                <th className={th}>Subtitle</th>
                <th className={th}>Order</th>
                <th className={th}>Status</th>
                <th className={`${th} text-right`}>Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {website.banners.map((banner) => (
                <tr key={banner.id} className="transition hover:bg-emerald-50/40">
                  <td className={`${td} font-bold text-slate-900`}>{banner.title}</td>
                  <td className={td}>{banner.subtitle}</td>
                  <td className={td}>
                    <span className="rounded-md bg-slate-100 px-2 py-1 text-xs font-bold text-slate-700">{banner.order}</span>
                  </td>
                  <td className={td}><Badge tone={banner.status === 'active' ? 'green' : 'red'}>{titleCase(banner.status)}</Badge></td>
                  <td className={td}>
                    <div className="flex items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => openBanner(banner)}
                        title="Edit banner"
                        aria-label="Edit banner"
                        className="rounded-xl bg-emerald-50 p-2 text-emerald-600 transition hover:bg-emerald-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
                      >
                        <Edit3 size={16} />
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteBanner(banner.id)}
                        title="Delete banner"
                        aria-label="Delete banner"
                        className="rounded-xl bg-red-50 p-2 text-red-500 transition hover:bg-red-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-400"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Featured / popular */}
      <div className="grid gap-6 xl:grid-cols-2">
        <Card className={`${cardClass} h-fit`}>
          <h3 className="mb-4 text-lg font-extrabold text-slate-900">Featured Medicines</h3>
          <div className="space-y-2">
            {state.products.filter((product) => product.visible).map((product) => (
              <label key={product.id} className={checkRow}>
                <span>{product.name}</span>
                <input type="checkbox" checked={website.featuredProductIds.includes(product.id)} onChange={() => toggleFeatured(product.id)} className={checkbox} />
              </label>
            ))}
          </div>
        </Card>
        <Card className={`${cardClass} h-fit`}>
          <h3 className="mb-4 text-lg font-extrabold text-slate-900">Popular Categories</h3>
          <div className="space-y-2">
            {state.categories.map((category) => (
              <label key={category.id} className={checkRow}>
                <span>{category.name}</span>
                <input type="checkbox" checked={website.popularCategoryIds.includes(category.id)} onChange={() => togglePopularCategory(category.id)} className={checkbox} />
              </label>
            ))}
          </div>
        </Card>
      </div>

      <Modal open={bannerOpen} onClose={() => setBannerOpen(false)} title={editingBanner ? 'Edit Banner' : 'Add Banner'}>
        <form onSubmit={saveBanner} className="space-y-4">
          <Field label="Title"><Input value={bannerForm.title} onChange={(e) => setBannerForm({ ...bannerForm, title: e.target.value })} /></Field>
          <Field label="Subtitle"><Textarea value={bannerForm.subtitle} onChange={(e) => setBannerForm({ ...bannerForm, subtitle: e.target.value })} /></Field>
          <div className="grid grid-cols-2 gap-4">
            <Field label="Order"><Input type="number" min="1" value={bannerForm.order} onChange={(e) => setBannerForm({ ...bannerForm, order: Number(e.target.value) })} /></Field>
            <Field label="Status"><Select value={bannerForm.status} onChange={(e) => setBannerForm({ ...bannerForm, status: e.target.value })}><option value="active">Active</option><option value="inactive">Inactive</option></Select></Field>
          </div>
          <Field label="Image URL"><Input value={bannerForm.image} onChange={(e) => setBannerForm({ ...bannerForm, image: e.target.value })} placeholder="/images/banner.jpg" /></Field>
          <div className="flex justify-end gap-2">
            <button type="button" className={secondaryBtn} onClick={() => setBannerOpen(false)}>Cancel</button>
            <button type="submit" className={primaryBtn}>Save Banner</button>
          </div>
        </form>
      </Modal>
    </div>
  )
}