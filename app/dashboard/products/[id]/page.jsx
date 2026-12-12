"use client"

import React, { useState, useEffect, Suspense } from "react"
import { useParams, useRouter } from "next/navigation"
import { useDispatch, useSelector } from "react-redux"
import Link from "next/link"
import {
  ArrowLeft,
  Save,
  Trash2,
  AlertCircle,
  Plus,
  X,
  Check,
  UploadCloud,
  Loader2,
  Image as ImageIcon,
} from "lucide-react"
import { selectSelectedProduct, selectProductsLoading } from "@/redux/slices/productSlice"
import {
  fetchProductDetails,
  updateProductAction,
  deleteProductAction,
} from "@/redux/actions/productActions"

function EditProductContent() {
  const params = useParams()
  const productId = params?.id
  const dispatch = useDispatch()
  const router = useRouter()

  const existingProduct = useSelector(selectSelectedProduct)
  const isGlobalLoading = useSelector(selectProductsLoading)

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
  const [toastMessage, setToastMessage] = useState("")
  const [errorMessage, setErrorMessage] = useState("")
  const [showDeleteModal, setShowDeleteModal] = useState(false)

  useEffect(() => {
    if (productId) {
      dispatch(fetchProductDetails(productId))
    }
  }, [productId, dispatch])

  useEffect(() => {
    if (existingProduct) {
      setFormData({
        title: existingProduct.title || existingProduct.name || "",
        category: existingProduct.category || "Indoor Plants",
        subcategory: existingProduct.subCategory || existingProduct.subcategory || "",
        price: existingProduct.price !== undefined ? String(existingProduct.price) : "",
        comparePrice: existingProduct.comparePrice !== null && existingProduct.comparePrice !== undefined ? String(existingProduct.comparePrice) : "",
        stock: existingProduct.stock !== undefined ? String(existingProduct.stock) : "",
        sku: existingProduct.sku || "",
        image: existingProduct.image || "",
        description: existingProduct.description || "",
        features: existingProduct.features && existingProduct.features.length > 0 ? existingProduct.features : [""],
        dimensions: existingProduct.dimensions || "",
        sunlight: existingProduct.sunlight || "Bright Indirect",
        watering: existingProduct.watering || "Moderate",
        isFeatured: Boolean(existingProduct.isFeatured),
        status: existingProduct.status || "Active",
      })
      setImagePreview(existingProduct.image || "")
    }
  }, [existingProduct])

  const handleImageFileChange = (e) => {
    const file = e.target.files?.[0]
    if (file) {
      setImageFile(file)
      setImagePreview(URL.createObjectURL(file))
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
    setLoading(true)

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

    const res = await dispatch(updateProductAction(productId, payload))
    setLoading(false)

    if (res.success) {
      setToastMessage("Specimen updated successfully!")
      setTimeout(() => setToastMessage(""), 3000)
    } else {
      setErrorMessage(res.message || "Failed to update product.")
    }
  }

  const handleDelete = async () => {
    setLoading(true)
    const res = await dispatch(deleteProductAction(productId))
    setLoading(false)
    if (res.success) {
      router.push("/dashboard/products")
    } else {
      setErrorMessage(res.message || "Could not delete product.")
    }
  }

  if (isGlobalLoading && !existingProduct) {
    return (
      <div className="p-16 text-center text-slate-400 flex flex-col items-center justify-center gap-3">
        <Loader2 className="w-8 h-8 animate-spin text-emerald-500" />
        <p className="text-xs font-semibold uppercase tracking-wider">Loading specimen records...</p>
      </div>
    )
  }

  if (!existingProduct && !isGlobalLoading) {
    return (
      <div className="max-w-4xl mx-auto space-y-6">
        <Link
          href="/dashboard/products"
          className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-400 hover:text-emerald-400 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Products Catalog
        </Link>
        <div className="bg-slate-900 rounded-2xl border border-slate-800 p-12 text-center space-y-4">
          <div className="w-16 h-16 rounded-full bg-rose-500/10 text-rose-400 flex items-center justify-center mx-auto border border-rose-500/20">
            <AlertCircle className="w-8 h-8" />
          </div>
          <h2 className="text-2xl font-serif font-bold text-white">Specimen Record Not Found</h2>
          <p className="text-sm text-slate-400 max-w-md mx-auto">
            The requested plant item does not exist in the database or has been permanently archived.
          </p>
          <Link
            href="/dashboard/products"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 text-white font-semibold text-xs transition hover:bg-emerald-500"
          >
            Return to Products
          </Link>
        </div>
      </div>
    )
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
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <Link
            href="/dashboard/products"
            className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-400 hover:text-emerald-400 transition-colors mb-2"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Products
          </Link>
          <h1 className="text-2xl sm:text-3xl font-serif font-bold text-white">Edit Specimen</h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Update pricing, inventory stock, features, and care specifications for {formData.title || "this item"}.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowDeleteModal(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-rose-400 bg-rose-500/10 hover:bg-rose-500/20 font-semibold text-xs transition-colors border border-rose-500/30 self-start sm:self-auto"
        >
          <Trash2 className="w-4 h-4" /> Delete Specimen
        </button>
      </div>

      {errorMessage && (
        <div className="flex items-center gap-2.5 p-4 rounded-xl border border-rose-500/30 bg-rose-500/10 text-rose-300 text-xs">
          <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
          <span>{errorMessage}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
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
                  placeholder="e.g. Ficus Lyrata (Fiddle Leaf Fig)"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-800 bg-slate-950 focus:outline-none focus:border-emerald-500 text-sm text-white"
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
                    placeholder="e.g. Specimen Trees, Fiberstone Pots"
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-800 bg-slate-950 focus:outline-none focus:border-emerald-500 text-sm text-white"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                  Description
                </label>
                <textarea
                  rows={4}
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Provide detailed description..."
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-800 bg-slate-950 focus:outline-none focus:border-emerald-500 text-sm text-white resize-none"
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
                    placeholder="1200"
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
                    placeholder="1500"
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
                    placeholder="15"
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
                      placeholder={`Feature ${idx + 1}`}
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

          {/* Right Column */}
          <div className="space-y-6">
            <div className="bg-slate-900/80 rounded-2xl border border-slate-800 p-6 space-y-4 shadow-sm">
              <h2 className="text-sm font-bold uppercase tracking-wider text-white border-b border-slate-800 pb-3">
                Specimen Imagery
              </h2>

              <div className="space-y-3">
                <div className="aspect-square rounded-xl border border-dashed border-slate-700 bg-slate-950 flex flex-col items-center justify-center overflow-hidden relative">
                  {imagePreview ? (
                    <img
                      src={imagePreview}
                      alt={formData.title}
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
                    Replace Image File
                  </label>
                  <label className="flex items-center justify-center gap-2 w-full p-2.5 rounded-xl border border-slate-800 bg-slate-950 hover:bg-slate-800/80 cursor-pointer text-xs font-semibold text-slate-300 transition">
                    <UploadCloud className="w-4 h-4 text-emerald-400" />
                    <span>Upload new image</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageFileChange}
                      className="hidden"
                    />
                  </label>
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
                    <option value="Full Sun">Full Sun</option>
                    <option value="Bright Indirect">Bright Indirect</option>
                    <option value="Partial Shade">Partial Shade</option>
                    <option value="Low Light">Low Light</option>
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
                    <option value="High (Daily)">High (Daily)</option>
                    <option value="Moderate">Moderate</option>
                    <option value="Low (Weekly)">Low (Weekly)</option>
                    <option value="Minimal (Drought Tolerant)">Minimal (Drought Tolerant)</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                    Status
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
                  <span>Saving Updates...</span>
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  <span>Save Changes</span>
                </>
              )}
            </button>
          </div>
        </div>
      </form>

      {/* Delete Confirmation Modal */}
      {showDeleteModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-slate-900 rounded-2xl max-w-md w-full p-6 space-y-6 border border-slate-800 shadow-2xl">
            <div className="w-12 h-12 rounded-xl bg-rose-500/10 text-rose-400 flex items-center justify-center border border-rose-500/20">
              <AlertCircle className="w-6 h-6" />
            </div>
            <div className="space-y-2">
              <h3 className="text-xl font-serif font-bold text-white">Delete Specimen</h3>
              <p className="text-xs text-slate-400">
                Are you sure you want to delete <span className="font-semibold text-white">{formData.title}</span>? This action cannot be undone.
              </p>
            </div>
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setShowDeleteModal(false)}
                className="px-4 py-2.5 rounded-xl border border-slate-800 text-slate-300 text-xs font-semibold hover:bg-slate-800 transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDelete}
                className="px-4 py-2.5 rounded-xl bg-rose-600 text-white text-xs font-semibold hover:bg-rose-500 transition-colors shadow-md shadow-rose-600/30"
              >
                Confirm Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default function EditProductPage() {
  return (
    <Suspense
      fallback={
        <div className="p-8 text-center text-slate-400 animate-pulse">
          Loading product details...
        </div>
      }
    >
      <EditProductContent />
    </Suspense>
  )
}