import { useState } from 'react'
import { Camera, KeyRound, Save, Settings2, Store, Truck, UserRound } from 'lucide-react'
import toast from 'react-hot-toast'
import { useAuth } from '../context/AuthContext'
import { useShop } from '../context/ShopContext'
import { PageHeader, Card, Field, Input, Textarea, Select, ConfirmDialog, Avatar } from '../components/common/ui'
import { uploadImage } from '../services/uploads'

// Shared styling
const primaryBtn =
  'inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white shadow-md shadow-emerald-600/20 transition hover:bg-emerald-700 focus:outline-none focus-visible:ring-4 focus-visible:ring-emerald-500/30'
const secondaryBtn =
  'inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 focus:outline-none focus-visible:ring-4 focus-visible:ring-slate-300/40'
const cardClass = 'rounded-3xl border border-slate-200/70 bg-white shadow-sm'
const sectionTitle = 'text-lg font-extrabold text-slate-900'

export default function Settings() {
  const { state, updateSettings, resetData } = useShop()
  const { user, updateProfile } = useAuth()
  const [tab, setTab] = useState('profile')
  const [resetOpen, setResetOpen] = useState(false)
  const [profileName, setProfileName] = useState(user?.name || '')
  const [profileEmail, setProfileEmail] = useState(user?.email || '')
  const [profileAvatar, setProfileAvatar] = useState(user?.avatar || '')
  const settings = state.settings

  const saveSection = async (section, values) => {
    const result = await updateSettings(section, values)
    if (result.ok) toast.success('Settings saved.')
    else toast.error(result.error)
  }

  const handleAvatar = async (event) => {
    const file = event.target.files?.[0]
    if (!file) return
    try {
      const url = await uploadImage(file)
      setProfileAvatar(url)
    } catch (error) {
      toast.error(error?.message || 'Photo upload failed.')
    }
    event.target.value = ''
  }

  const saveProfile = async (event) => {
    event.preventDefault()
    await updateProfile({ name: profileName.trim() || user?.name, email: profileEmail.trim() || user?.email, avatar: profileAvatar })
    toast.success('Profile updated.')
  }

  const tabs = [
    { id: 'profile', label: 'My Profile', icon: UserRound },
    { id: 'shop', label: 'Shop Profile', icon: Store },
    { id: 'business', label: 'Business Details', icon: Settings2 },
    { id: 'operations', label: 'Operations', icon: Truck },
    { id: 'platform', label: 'Platform', icon: KeyRound },
  ]

  return (
    <div className="space-y-6">
      <PageHeader title="Settings" subtitle="Configure shop profile, operations, invoices and platform preferences." />

      {/* Tabs */}
      <div className="flex flex-wrap gap-1.5 rounded-2xl border border-slate-200/70 bg-white p-1.5 shadow-sm">
        {tabs.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm transition focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 ${
              tab === id
                ? 'bg-emerald-600 font-bold text-white shadow-md shadow-emerald-600/20'
                : 'font-semibold text-slate-600 hover:bg-emerald-50 hover:text-emerald-800'
            }`}
          >
            <Icon size={16} /> {label}
          </button>
        ))}
      </div>

      {tab === 'profile' && (
        <Card className={`${cardClass} sm:!p-8`}>
          <form onSubmit={saveProfile} className="grid gap-8 lg:grid-cols-[260px_1fr]">
            <div className="flex flex-col items-center gap-4 rounded-3xl border border-emerald-100 bg-gradient-to-b from-emerald-50 to-white p-6 text-center">
              <Avatar name={profileName || user?.name || 'Admin'} image={profileAvatar} className="h-28 w-28 rounded-[2rem] text-3xl shadow-md" />
              <div className="w-full">
                <label className={`${secondaryBtn} w-full cursor-pointer !px-3 !py-2 text-xs`}>
                  <Camera size={15} /> Change photo
                  <input type="file" accept="image/*" className="hidden" onChange={handleAvatar} />
                </label>
                {profileAvatar && <button type="button" className="mt-2 text-xs font-bold text-red-500 hover:text-red-600 hover:underline" onClick={() => setProfileAvatar('')}>Remove photo</button>}
              </div>
              <p className="text-[11px] leading-4 text-slate-500">Profile photo is saved to your admin account.</p>
            </div>
            <div className="grid content-start gap-4 md:grid-cols-2">
              <Field label="Display name"><Input value={profileName} onChange={(event) => setProfileName(event.target.value)} placeholder="Your name" /></Field>
              <Field label="Email"><Input type="email" value={profileEmail} onChange={(event) => setProfileEmail(event.target.value)} /></Field>
              <Field label="Role"><Input value={user?.role || 'admin'} disabled /></Field>
              <Field label="Login credential"><Input value={user?.email || ''} disabled /></Field>
              <div className="flex items-end md:col-span-2"><button className={primaryBtn}><Save size={16} /> Save Profile</button></div>
            </div>
          </form>
        </Card>
      )}

      {tab === 'shop' && (
        <Card className={`${cardClass} sm:!p-8`}>
          <form onSubmit={(event) => { event.preventDefault(); const form = event.target; saveSection('shop', { name: form.shopName.value, shopName: form.shopName.value, tagline: form.tagline.value, logo: form.logo.value, address: form.address.value, phone: form.phone.value, email: form.email.value, openingHours: form.openingHours.value, mapsUrl: form.mapsUrl.value }) }} className="grid gap-4 md:grid-cols-2">
            <Field label="Shop name"><Input name="shopName" defaultValue={settings.shop.name} /></Field>
            <Field label="Tagline"><Input name="tagline" defaultValue={settings.shop.tagline} /></Field>
            <Field label="Logo URL" className="md:col-span-2"><Input name="logo" defaultValue={settings.shop.logo} placeholder="/images/logo.png" /></Field>
            <Field label="Google Maps link" className="md:col-span-2"><Input name="mapsUrl" defaultValue={settings.shop.mapsUrl} placeholder="https://maps.app.goo.gl/..." /></Field>
            <Field label="Address" className="md:col-span-2"><Textarea name="address" defaultValue={settings.shop.address} /></Field>
            <Field label="Contact number"><Input name="phone" defaultValue={settings.shop.phone} /></Field>
            <Field label="Email"><Input type="email" name="email" defaultValue={settings.shop.email} /></Field>
            <Field label="Opening hours"><Input name="openingHours" defaultValue={settings.shop.openingHours} /></Field>
            <div className="flex items-end"><button className={primaryBtn}><Save size={16} /> Save Shop Profile</button></div>
          </form>
        </Card>
      )}

      {tab === 'business' && (
        <Card className={`${cardClass} sm:!p-8`}>
          <form onSubmit={(event) => { event.preventDefault(); const form = event.target; saveSection('business', { gstin: form.gstin.value, drugLicenseNumber: form.drugLicenseNumber.value, pharmacyRegistration: form.pharmacyRegistration.value, panNumber: form.panNumber.value }) }} className="grid gap-4 md:grid-cols-2">
            <Field label="GSTIN"><Input name="gstin" defaultValue={settings.business.gstin} placeholder="Not configured" /></Field>
            <Field label="PAN number"><Input name="panNumber" defaultValue={settings.business.panNumber} /></Field>
            <Field label="Drug license number"><Input name="drugLicenseNumber" defaultValue={settings.business.drugLicenseNumber} /></Field>
            <Field label="Pharmacy registration"><Input name="pharmacyRegistration" defaultValue={settings.business.pharmacyRegistration} /></Field>
            <p className="rounded-2xl border border-amber-100 bg-amber-50 p-3 text-xs leading-5 text-amber-800 md:col-span-2">Do not enter unverified statutory details. These fields are placeholders until the backend provides verified business configuration.</p>
            <div className="flex items-end"><button className={primaryBtn}><Save size={16} /> Save Business Details</button></div>
          </form>
        </Card>
      )}

      {tab === 'operations' && (
        <Card className={`${cardClass} sm:!p-8`}>
          <form onSubmit={(event) => { event.preventDefault(); const form = event.target; saveSection('operations', { deliveryCharges: Number(form.deliveryCharges.value), minimumOrderAmount: Number(form.minimumOrderAmount.value), freeDeliveryAbove: Number(form.freeDeliveryAbove.value), lowStockThreshold: Number(form.lowStockThreshold.value), expiryAlertThresholdDays: Number(form.expiryAlertThresholdDays.value), invoicePrefix: form.invoicePrefix.value, invoiceFooter: form.invoiceFooter.value }) }} className="grid gap-4 md:grid-cols-2">
            <Field label="Delivery charges (₹)"><Input type="number" min="0" name="deliveryCharges" defaultValue={settings.operations.deliveryCharges} /></Field>
            <Field label="Minimum order amount (₹)"><Input type="number" min="0" name="minimumOrderAmount" defaultValue={settings.operations.minimumOrderAmount} /></Field>
            <Field label="Free delivery above (₹)"><Input type="number" min="0" name="freeDeliveryAbove" defaultValue={settings.operations.freeDeliveryAbove} /></Field>
            <Field label="Low stock threshold"><Input type="number" min="0" name="lowStockThreshold" defaultValue={settings.operations.lowStockThreshold} /></Field>
            <Field label="Expiry alert threshold (days)"><Input type="number" min="1" name="expiryAlertThresholdDays" defaultValue={settings.operations.expiryAlertThresholdDays} /></Field>
            <Field label="Invoice prefix"><Input name="invoicePrefix" defaultValue={settings.operations.invoicePrefix} /></Field>
            <Field label="Invoice footer" className="md:col-span-2"><Textarea name="invoiceFooter" defaultValue={settings.operations.invoiceFooter} /></Field>
            <div className="flex items-end"><button className={primaryBtn}><Save size={16} /> Save Operations</button></div>
          </form>
        </Card>
      )}

      {tab === 'platform' && (
        <div className="grid gap-6 xl:grid-cols-2">
          <Card className={`${cardClass} h-fit`}>
            <h3 className={`mb-4 ${sectionTitle}`}>Platform Settings</h3>
            <form onSubmit={(event) => { event.preventDefault(); const form = event.target; saveSection('platform', { theme: form.theme.value, emailNotifications: form.emailNotifications.checked, smsNotifications: form.smsNotifications.checked, lowStockAlerts: form.lowStockAlerts.checked, expiryAlerts: form.expiryAlerts.checked, prescriptionAlerts: form.prescriptionAlerts.checked }) }} className="space-y-4">
              <Field label="Theme">
                <Select name="theme" defaultValue={settings.platform.theme || 'light'}>
                  <option value="light">Light</option>
                  <option value="dark">Dark</option>
                </Select>
              </Field>
              <p className="-mt-2 text-xs text-slate-500">Applies to the admin dashboard immediately after saving.</p>
              {[
                ['emailNotifications', 'Email notifications'],
                ['smsNotifications', 'SMS notifications'],
                ['lowStockAlerts', 'Low stock alerts'],
                ['expiryAlerts', 'Expiry alerts'],
                ['prescriptionAlerts', 'Prescription alerts'],
              ].map(([name, label]) => (
                <label key={name} className="flex cursor-pointer items-center justify-between rounded-2xl border border-slate-200 bg-slate-50/70 px-4 py-3 text-sm font-semibold text-slate-700 transition hover:border-emerald-200 hover:bg-emerald-50/50">
                  {label}
                  <input type="checkbox" name={name} defaultChecked={settings.platform[name] !== false} className="h-4 w-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500" />
                </label>
              ))}
              <p className="text-xs leading-5 text-slate-500">
                Low stock, expiry and prescription alerts control in-app notifications and dashboard widgets. Email/SMS preferences are saved for when a messaging gateway is configured.
              </p>
              <button className={primaryBtn}><Save size={16} /> Save Platform Settings</button>
            </form>
          </Card>

          <div className="space-y-6">
            <Card className={cardClass}>
              <h3 className={sectionTitle}>Change Password</h3>
              <p className="mb-4 mt-1 text-sm text-slate-500">Password changes are not connected to the backend yet.</p>
              <form onSubmit={(event) => { event.preventDefault(); toast.info('Password change is not available yet.') }} className="space-y-4">
                <Field label="Current password"><Input type="password" required /></Field>
                <Field label="New password"><Input type="password" required minLength={8} /></Field>
                <Field label="Confirm new password"><Input type="password" required minLength={8} /></Field>
                <button className={primaryBtn}><KeyRound size={16} /> Update Password</button>
              </form>
            </Card>

            <Card className={`${cardClass} border-emerald-100 bg-emerald-50/50`}>
              <h3 className="text-lg font-extrabold text-emerald-900">Backend data</h3>
              <p className="mt-1 text-sm text-emerald-800/80">Reload all admin data from the backend.</p>
              <button type="button" onClick={() => setResetOpen(true)} className={`${primaryBtn} mt-4`}>Refresh Data</button>
            </Card>
          </div>
        </div>
      )}

      <ConfirmDialog open={resetOpen} onClose={() => setResetOpen(false)} onConfirm={async () => { await resetData(); toast.success('Data refreshed.'); setResetOpen(false) }} title="Refresh data" message="Reload all data from the backend?" />
    </div>
  )
}