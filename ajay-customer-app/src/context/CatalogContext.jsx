import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import api from '../services/api'
import { productService, categoryService } from '../services'
import { getCategoryMeta } from '../utils/categoryMeta'

const CatalogContext = createContext(null)

const emptyBusiness = {
  name: '',
  tagline: 'Trusted pharmacy & healthcare store',
  phoneDisplay: '',
  phoneHref: '',
  email: '',
  emailHref: '',
  addressOneLine: '',
  gstNumber: '',
}

const mapsDirectionsUrl = (address) =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address || '')}`
const mapsEmbedUrl = (address) =>
  `https://www.google.com/maps?q=${encodeURIComponent(address || '')}&output=embed`

export function CatalogProvider({ children }) {
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [settings, setSettings] = useState(null)
  const [website, setWebsite] = useState(null)
  const [loading, setLoading] = useState(true)

  const refresh = async () => {
    setLoading(true)
    try {
      const [productRes, categoryRes, settingsRes, websiteRes] = await Promise.all([
        productService.list().catch(() => []),
        categoryService.list().catch(() => []),
        api.get('/settings').catch(() => null),
        api.get('/website').catch(() => null),
      ])
      const productList = Array.isArray(productRes) ? productRes : productRes?.products || []
      const categoryList = Array.isArray(categoryRes) ? categoryRes : categoryRes?.categories || []
      setProducts(productList)
      setCategories(
        categoryList
          .filter((c) => c.status !== 'inactive')
          .map((c) => ({ ...c, ...getCategoryMeta(c) })),
      )
      setSettings(settingsRes?.settings || settingsRes || null)
      setWebsite(websiteRes || null)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { refresh() }, [])

  const activeProducts = useMemo(() => products.filter((p) => p.active !== false), [products])

  const getProductById = (id) => products.find((p) => String(p.id) === String(id)) || null

  const getCategoryById = (idOrSlug) =>
    categories.find((c) =>
      String(c.id) === String(idOrSlug) ||
      c.slug === idOrSlug ||
      String(c.name).toLowerCase() === String(idOrSlug).toLowerCase(),
    ) || null

  const business = useMemo(() => {
    const shop = settings?.shop || {}
    const phone = shop.phone || ''
    const email = shop.email || ''
    const address = shop.address || ''
    return {
      name: shop.shopName || shop.name || 'AJAY DRUG SHOP',
      tagline: website?.announcement || emptyBusiness.tagline,
      phoneDisplay: phone,
      phoneHref: phone ? `tel:${phone}` : '',
      email,
      emailHref: email ? `mailto:${email}` : '',
      addressOneLine: address,
      gstNumber: shop.gstNumber || '',
      mapsUrl: shop.mapsUrl || '',
    }
  }, [settings, website])

  const value = {
    products,
    activeProducts,
    categories,
    business,
    mapsDirectionsUrl: business.mapsUrl || mapsDirectionsUrl(business.addressOneLine),
    mapsEmbedUrl: mapsEmbedUrl(business.addressOneLine),
    operations: settings?.operations || {},
    loading,
    refresh,
    getProductById,
    getCategoryById,
  }

  return <CatalogContext.Provider value={value}>{children}</CatalogContext.Provider>
}

export const useCatalog = () => {
  const ctx = useContext(CatalogContext)
  if (!ctx) throw new Error('useCatalog must be used within CatalogProvider')
  return ctx
}
