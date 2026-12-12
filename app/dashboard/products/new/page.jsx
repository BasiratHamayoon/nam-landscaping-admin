"use client"

import React, { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { useDispatch } from "react-redux"
import Link from "next/link"
import {
  ArrowLeft,
  Save,
  Plus,
  X,
  Image as ImageIcon,
  Check,
  UploadCloud,
  Loader2,
  AlertCircle,
} from "lucide-react"
import { createProductAction } from "@/redux/actions/productActions"

export default function NewProductPage() {
  const router = useRouter()
  const dispatch = useDispatch()

  const [formData, setFormData] = useState({
    title: "",
    category: "Indoor Plants",
    subcategory: "",
    price: "",
    comparePrice: "",
    stock: "",
    sku: "",
    image: "",
    description: "",
    features: [""],
    dimensions: "",
    sunlight: "Bright Indirect",
    watering: "Moderate",
    isFeatured: false,
    status: "Active",
  })

  const [imageFile, setImageFile] = useState(null)
  const [imagePreview, setImagePreview] = useState("")
  const [loading, setLoading] = useState(false)
  const [errorMessage, setErrorMessage] = useState("")
  const [toastMessage, setToastMessage] = useState("")

  useEffect(() => {
    const generatedSku = `ML-${Math.floor(1000 + Math.random() * 9000)}`
    setFormData((prev) => ({ ...prev, sku: generatedSku }))
  }, [])

  const handleImageFileChange = (e) => {
    const file = e.target.files?.[0]
    if (file) {
      setImageFile(file)
      setImagePreview(URL.createObjectURL(file))
      setFormData((prev) => ({ ...prev, image: "" }))
    }
  }

  const handleFeatureChange = (index, value) => {
    const updated = [...formData.features]
    updated[index] = value
    setFormData({ ...formData, features: updated })
  }

  const addFeatureField = () => {
    setFormData({ ...formData, features: [...formData.features, ""] })
  }

  const removeFeatureField = (index) => {
    const updated = formData.features.filter((_, i) => i !== index)
    setFormData({ ...formData, features: updated.length > 0 ? updated : [""] })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setErrorMessage("")

    if (!imageFile && !formData.image) {
      setErrorMessage("Please provide either a product image URL or upload a file.")
      return
    }

    setLoading(true)

    // Build payload (FormData if image uploaded; JSON otherwise)
    let payload
    if (imageFile) {
      const data = new FormData()
      data.append("image", imageFile)
      data.append("title", formData.title)
      data.append("category", formData.category)
      data.append("subcategory", formData.subcategory)
      data.append("price", formData.price)
      if (formData.comparePrice) data.append("comparePrice", formData.comparePrice)
      data.append("stock", formData.stock)
      data.append("sku", formData.sku)
      data.append("description", formData.description)
      data.append("dimensions", formData.dimensions)
      data.append("sunlight", formData.sunlight)
      data.append("watering", formData.watering)
      data.append("isFeatured", String(formData.isFeatured))
      data.append("status", formData.status)

      formData.features
        .filter((f) => f.trim() !== "")
        .forEach((feat) => data.append("features", feat))

      payload = data
    } else {
      payload = {
        ...formData,
        price: Number(formData.price),
        comparePrice: formData.comparePrice ? Number(formData.comparePrice) : null,
        stock: Number(formData.stock),
        features: formData.features.filter((f) => f.trim() !== ""),
      }
    }

    const res = await dispatch(createProductAction(payload))
    setLoading(false)

    if (res.success) {
      setToastMessage("Specimen created successfully in catalog!")
      setTimeout(() => {
        router.push("/dashboard/products")
      }, 1200)
    } else {
      setErrorMessage(res.message || "Failed to create product. Check all fields.")
    }
  }

  return (
    <div className="max-w-5xl mx-auto space-y-6 pb-12">
      {toastMessage && (
        <div className="fixed top-6 right-6 z-50 bg-emerald-600 text-white px-5 py-3 rounded-xl shadow-2xl flex items-center gap-3">
          <Check className="w-5 h-5 text-white" />
          <span className="text-sm font-semibold">{toastMessage}</span>
        </div>
      )}

      {/* Header */}
      <div>
        <Link
          href="/dashboard/products"
          className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-400 hover:text-emerald-400 transition-colors mb-2"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Products Catalog
        </Link>
        <h1 className="text-2xl sm:text-3xl font-serif font-bold text-white">Add New Specimen</h1>
        <p className="text-xs sm:text-sm text-slate-400 mt-1">
          Publish a new botanical specimen, luxury planter, or irrigation system to the boutique catalog.
        </p>
      </div>

      {errorMessage && (
        <div className="flex items-center gap-2.5 p-4 rounded-xl border border-rose-500/30 bg-rose-500/10 text-rose-300 text-xs">
          <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
          <span>{errorMessage}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Details (2 Cols) */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-slate-900/80 rounded-2xl border border-slate-800 p-6 space-y-4 shadow-sm">
              <h2 className="text-sm font-bold uppercase tracking-wider text-white border-b border-slate-800 pb-3">
                General Specimen Information
              </h2>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                  Product Title *
                </label>
                <input
                  type="text"
                  required
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="e.g. Royal Phoenix Dactylifera (Date Palm)"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-800 bg-slate-950 focus:outline-none focus:border-emerald-500 text-sm text-white placeholder-slate-600"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                    Category *
                  </label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-800 bg-slate-950 focus:outline-none focus:border-emerald-500 text-sm text-white"
                  >
                    <option value="Indoor Plants">Indoor Plants</option>
                    <option value="Outdoor Palms">Outdoor Palms & Trees</option>
                    <option value="Luxury Planters">Luxury Planters</option>
                    <option value="Irrigation Systems">Irrigation Systems</option>
                    <option value="Garden Accents">Garden Accents & Turf</option>
                    <option value="Care & Maintenance">Care & Maintenance</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                    Subcategory / Tag
                  </label>
                  <input
                    type="text"
                    value={formData.subcategory}
                    onChange={(e) => setFormData({ ...formData, subcategory: e.target.value })}
                    placeholder="e.g. Specimen Palms, Fiberstone Pots"
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-800 bg-slate-950 focus:outline-none focus:border-emerald-500 text-sm text-white placeholder-slate-600"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                  Detailed Botanical Description
                </label>
                <textarea
                  rows={4}
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Provide botanical origins, soil compatibility, and landscaping recommendations..."
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-800 bg-slate-950 focus:outline-none focus:border-emerald-500 text-sm text-white placeholder-slate-600 resize-none"
                />
              </div>
            </div>

            {/* Pricing & Stock */}
            <div className="bg-slate-900/80 rounded-2xl border border-slate-800 p-6 space-y-4 shadow-sm">
              <h2 className="text-sm font-bold uppercase tracking-wider text-white border-b border-slate-800 pb-3">
                Pricing & Inventory Telemetry
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                    Retail Price (AED) *
                  </label>
                  <input
                    type="number"
                    required
                    min="0"
                    step="0.01"
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                    placeholder="1800"
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-800 bg-slate-950 focus:outline-none focus:border-emerald-500 text-sm text-white"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                    Compare Price (AED)
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={formData.comparePrice}
                    onChange={(e) => setFormData({ ...formData, comparePrice: e.target.value })}
                    placeholder="2200"
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-800 bg-slate-950 focus:outline-none focus:border-emerald-500 text-sm text-white"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                    Stock Quantity *
                  </label>
                  <input
                    type="number"
                    required
                    min="0"
                    value={formData.stock}
                    onChange={(e) => setFormData({ ...formData, stock: e.target.value })}
                    placeholder="10"
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-800 bg-slate-950 focus:outline-none focus:border-emerald-500 text-sm text-white"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                    Inventory SKU Code
                  </label>
                  <input
                    type="text"
                    value={formData.sku}
                    onChange={(e) => setFormData({ ...formData, sku: e.target.value.toUpperCase() })}
                    placeholder="ML-1001"
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-800 bg-slate-950 focus:outline-none focus:border-emerald-500 text-sm text-white font-mono"
                  />
                </div>
              </div>
            </div>

            {/* Key Features */}
            <div className="bg-slate-900/80 rounded-2xl border border-slate-800 p-6 space-y-4 shadow-sm">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <h2 className="text-sm font-bold uppercase tracking-wider text-white">
                  Signature Specifications & Highlights
                </h2>
                <button
                  type="button"
                  onClick={addFeatureField}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-400 hover:underline"
                >
                  <Plus className="w-3.5 h-3.5" /> Add Bullet
                </button>
              </div>

              <div className="space-y-3">
                {formData.features.map((feature, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <input
                      type="text"
                      value={feature}
                      onChange={(e) => handleFeatureChange(idx, e.target.value)}
                      placeholder={`Feature ${idx + 1} (e.g. Drought-tolerant once established)`}
                      className="flex-1 px-4 py-2 rounded-xl border border-slate-800 bg-slate-950 focus:outline-none focus:border-emerald-500 text-sm text-white"
                    />
                    {formData.features.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeFeatureField(idx)}
                        className="p-2 text-rose-400 hover:bg-rose-500/10 rounded-lg transition-colors"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column (Image + Care Specs) */}
          <div className="space-y-6">
            <div className="bg-slate-900/80 rounded-2xl border border-slate-800 p-6 space-y-4 shadow-sm">
              <h2 className="text-sm font-bold uppercase tracking-wider text-white border-b border-slate-800 pb-3">
                Specimen Imagery
              </h2>

              <div className="space-y-3">
                <div className="aspect-square rounded-xl border border-dashed border-slate-700 bg-slate-950 flex flex-col items-center justify-center overflow-hidden relative">
                  {imagePreview || formData.image ? (
                    <img
                      src={imagePreview || formData.image}
                      alt="Specimen preview"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="text-center p-4 space-y-2">
                      <ImageIcon className="w-8 h-8 mx-auto text-slate-600" />
                      <p className="text-xs text-slate-500">Image Preview</p>
                    </div>
                  )}
                </div>

                <div className="pt-2">
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1">
                    Upload Image File
                  </label>
                  <label className="flex items-center justify-center gap-2 w-full p-2.5 rounded-xl border border-slate-800 bg-slate-950 hover:bg-slate-800/80 cursor-pointer text-xs font-semibold text-slate-300 transition">
                    <UploadCloud className="w-4 h-4 text-emerald-400" />
                    <span>Choose file to upload</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageFileChange}
                      className="hidden"
                    />
                  </label>
                </div>

                <div className="relative flex items-center justify-center my-2">
                  <div className="border-t border-slate-800 w-full" />
                  <span className="bg-slate-900 px-2 text-[10px] text-slate-500 uppercase">or URL</span>
                  <div className="border-t border-slate-800 w-full" />
                </div>

                <div>
                  <input
                    type="url"
                    value={formData.image}
                    onChange={(e) => {
                      setFormData({ ...formData, image: e.target.value })
                      setImageFile(null)
                      setImagePreview("")
                    }}
                    placeholder="https://images.unsplash.com/..."
                    className="w-full px-4 py-2 rounded-xl border border-slate-800 bg-slate-950 focus:outline-none focus:border-emerald-500 text-xs text-white placeholder-slate-600"
                  />
                </div>
              </div>
            </div>

            {/* Care and Settings */}
            <div className="bg-slate-900/80 rounded-2xl border border-slate-800 p-6 space-y-4 shadow-sm">
              <h2 className="text-sm font-bold uppercase tracking-wider text-white border-b border-slate-800 pb-3">
                Care & Horticultural Parameters
              </h2>

              <div className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                    Sunlight Requirement
                  </label>
                  <select
                    value={formData.sunlight}
                    onChange={(e) => setFormData({ ...formData, sunlight: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-800 bg-slate-950 focus:outline-none focus:border-emerald-500 text-sm text-white"
                  >
                    <option value="Full Sun">Full Sun (Direct Desert)</option>
                    <option value="Bright Indirect">Bright Indirect</option>
                    <option value="Partial Shade">Partial Shade</option>
                    <option value="Low Light">Low Light (Interior)</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                    Watering Needs
                  </label>
                  <select
                    value={formData.watering}
                    onChange={(e) => setFormData({ ...formData, watering: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-800 bg-slate-950 focus:outline-none focus:border-emerald-500 text-sm text-white"
                  >
                    <option value="High (Daily)">High (Daily Irrigation)</option>
                    <option value="Moderate">Moderate (2-3x Weekly)</option>
                    <option value="Low (Weekly)">Low (Weekly)</option>
                    <option value="Minimal (Drought Tolerant)">Minimal (Drought Tolerant)</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                    Publication Status
                  </label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-800 bg-slate-950 focus:outline-none focus:border-emerald-500 text-sm text-white"
                  >
                    <option value="Active">Active</option>
                    <option value="Draft">Draft</option>
                    <option value="Out of Stock">Out of Stock</option>
                    <option value="Archived">Archived</option>
                  </select>
                </div>

                <div className="pt-2">
                  <label className="flex items-center gap-3 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formData.isFeatured}
                      onChange={(e) => setFormData({ ...formData, isFeatured: e.target.checked })}
                      className="w-4 h-4 rounded border-slate-800 bg-slate-950 text-emerald-600 focus:ring-emerald-500/20"
                    />
                    <span className="text-xs font-medium text-slate-300">
                      Feature on Storefront Homepage
                    </span>
                  </label>
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 px-6 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-semibold text-sm transition-all flex items-center justify-center gap-2 shadow-lg shadow-emerald-600/30 disabled:opacity-50"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Publishing Specimen...</span>
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  <span>Publish Product</span>
                </>
              )}
            </button>
          </div>
        </div>
      </form>
    </div>
  )
}