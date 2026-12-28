import React, { useEffect, useState } from "react";
import { X, Plus, Save } from "lucide-react";

const initialForm = {
  name: "",
  description: "",
  price: "",
  stock: "",
  category: "",
  brand: "",
  thumbnail: "",
  images: "",
};

export default function AddProductModal({
  isOpen,
  onClose,
  onSubmit,
  editingProduct = null,
  submitting = false,
}) {
  const [formData, setFormData] = useState(initialForm);
  const [error, setError] = useState("");

  useEffect(() => {
    if (editingProduct) {
      setFormData({
        name: editingProduct.name || "",
        description: editingProduct.description || "",
        price: editingProduct.price ?? "",
        stock: editingProduct.stock ?? "",
        category: editingProduct.category || "",
        brand: editingProduct.brand || "",
        thumbnail: editingProduct.thumbnail || "",
        images: Array.isArray(editingProduct.images)
          ? editingProduct.images.join(", ")
          : "",
      });
    } else {
      setFormData(initialForm);
    }
    setError("");
  }, [editingProduct, isOpen]);

  if (!isOpen) return null;

  const isEditing = Boolean(editingProduct);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setError("");

    if (
      !formData.name.trim() ||
      !formData.description.trim() ||
      formData.price === "" ||
      formData.stock === "" ||
      !formData.category.trim() ||
      !formData.thumbnail.trim()
    ) {
      setError("Please fill in all required fields.");
      return;
    }

    const numericPrice = Number(formData.price);
    const numericStock = Number(formData.stock);

    if (
      numericPrice < 0 ||
      numericStock < 0 ||
      !Number.isFinite(numericPrice) ||
      !Number.isInteger(numericStock)
    ) {
      setError("Enter a valid price and whole-number stock quantity.");
      return;
    }

    const imagesArray = formData.images
      .split(",")
      .map((url) => url.trim())
      .filter(Boolean);

    if (imagesArray.length === 0) {
      setError("Please provide at least one image URL.");
      return;
    }

    const productData = {
      name: formData.name.trim(),
      description: formData.description.trim(),
      brand: formData.brand.trim(),
      price: numericPrice,
      stock: numericStock,
      category: formData.category.trim(),
      thumbnail: formData.thumbnail.trim(),
      images: imagesArray,
    };

    onSubmit(productData);
  };

  const inputStyle =
    "w-full rounded-xl border border-[#34443A] bg-[#101412] px-4 py-3 text-sm text-white outline-none placeholder:text-gray-600 focus:border-[#3D9B79]";

  const fields = [
    { name: "name", label: "Product Name", placeholder: "Enter product name" },
    { name: "brand", label: "Brand", placeholder: "Enter brand" },
    { name: "price", label: "Price (₹)", placeholder: "Enter price", type: "number" },
    { name: "stock", label: "Stock Quantity", placeholder: "Enter stock", type: "number" },
    { name: "category", label: "Category", placeholder: "Enter category" },
    { name: "thumbnail", label: "Thumbnail URL", placeholder: "Paste image URL" },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl border border-[#34443A] bg-[#171F1A] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-[#29372F] bg-[#171F1A] p-6">
          <div>
            <h2 className="text-xl font-bold">
              {isEditing ? "Update Product" : "Add New Product"}
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              {isEditing
                ? "Modify the product details or stock quantity below."
                : "Enter the product information below."}
            </p>
          </div>

          <button onClick={onClose} type="button" className="text-gray-400 hover:text-white">
            <X size={22} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5 p-6">
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            {fields.map((field) => (
              <div key={field.name}>
                <label className="mb-2 block text-sm font-medium text-gray-300">
                  {field.label}
                </label>
                <input
                  name={field.name}
                  type={field.type || "text"}
                  placeholder={field.placeholder}
                  value={formData[field.name]}
                  onChange={handleChange}
                  className={inputStyle}
                  min={field.type === "number" ? 0 : undefined}
                  step={field.name === "price" ? "0.01" : "1"}
                />
              </div>
            ))}
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-gray-300">
              Description
            </label>
            <textarea
              name="description"
              rows={4}
              value={formData.description}
              onChange={handleChange}
              placeholder="Describe your product..."
              className={inputStyle}
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-gray-300">
              Additional Image URLs
            </label>
            <textarea
              name="images"
              rows={2}
              value={formData.images}
              onChange={handleChange}
              placeholder="Enter image URLs separated by commas"
              className={inputStyle}
            />
            <p className="mt-2 text-xs text-gray-500">
              Separate multiple image URLs with commas.
            </p>
          </div>

          {error && (
            <p className="rounded-lg bg-red-500/10 p-3 text-sm text-red-400">
              {error}
            </p>
          )}

          <div className="flex justify-end gap-3 border-t border-[#29372F] pt-5">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-[#34443A] px-5 py-3 text-sm text-gray-300 hover:bg-[#29372F]"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={submitting}
              className="flex items-center gap-2 rounded-xl bg-[#3D9B79] px-5 py-3 text-sm font-semibold hover:bg-[#328568] disabled:opacity-60"
            >
              {isEditing ? <Save size={17} /> : <Plus size={17} />}
              {submitting
                ? "Saving..."
                : isEditing
                ? "Save Changes"
                : "Add Product"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
