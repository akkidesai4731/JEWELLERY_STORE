import { useEffect, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
  Save,
  ArrowLeft,
  ImagePlus,
  X,
  UploadCloud,
  Package,
  IndianRupee,
  Gem,
  Images,
  FileText,
  Star,
  Loader2,
} from "lucide-react";

import api from "../api/axios";
import { categories, categoryFields } from "../config/Categoryfield";

const initialForm = {
  name: "",
  description: "",
  category: "Necklaces",
  price: "",
  compareAtPrice: "",
  metal: "Gold",
  purity: "22K",
  grossWeight: "",
  netWeight: "",
  stock: "1",
  highlightsText: "",
  specificationsText: "",
  isFeatured: false,
};

const inputClass =
  "w-full rounded-lg border border-[#e5ded2] bg-white px-4 py-3 text-sm text-[#382d25] outline-none transition placeholder:text-[#aaa198] hover:border-[#c7ad82] focus:border-[#aa8952] focus:ring-2 focus:ring-[#aa8952]/10";

const labelClass = "mb-2 block text-sm font-semibold text-[#493b30]";

const sectionClass =
  "mb-7 rounded-xl border border-[#eee8df] bg-white p-5 sm:p-7";

function AddProduct() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const editId = searchParams.get("edit");
  const isEditMode = Boolean(editId);

  const initialCategory = categories.includes(searchParams.get("category"))
    ? searchParams.get("category")
    : "Necklaces";

  const [form, setForm] = useState({
    ...initialForm,
    category: initialCategory,
  });

  const [details, setDetails] = useState({});
  const [existingImages, setExistingImages] = useState([]);
  const [selectedImages, setSelectedImages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(isEditMode);
  const [error, setError] = useState("");

  const selectedImagesRef = useRef([]);

  useEffect(() => {
    selectedImagesRef.current = selectedImages;
  }, [selectedImages]);

  useEffect(() => {
    return () => {
      selectedImagesRef.current.forEach((image) => {
        URL.revokeObjectURL(image.preview);
      });
    };
  }, []);

  // LOAD EXISTING PRODUCT
  useEffect(() => {
    if (!editId) return;

    let cancelled = false;

    const loadProduct = async () => {
      setFetching(true);
      setError("");

      try {
        const { data } = await api.get(`/products/admin/${editId}`);
        const product = data.product;

        if (!product) {
          throw new Error("Product information was not returned.");
        }

        if (cancelled) return;

        const productImages = Array.isArray(product.images)
          ? product.images
          : [];

        const imageIds = Array.isArray(product.imagePublicIds)
          ? product.imagePublicIds
          : [];

        const imageList = productImages.map((url, index) => ({
          url,
          publicId: imageIds[index] || "",
        }));

        if (imageList.length === 0 && product.thumbnail) {
          imageList.push({
            url: product.thumbnail,
            publicId: product.thumbnailPublicId || "",
          });
        }

        setForm({
          name: product.name || "",
          description: product.description || "",
          category: product.category || "Necklaces",
          price: product.price ?? "",
          compareAtPrice: product.compareAtPrice ?? "",
          metal: product.metal || "Gold",
          purity: product.purity || "22K",
          grossWeight: product.grossWeight ?? "",
          netWeight: product.netWeight ?? "",
          stock: product.stock ?? 0,
          highlightsText: (product.highlights || []).join("\n"),
          specificationsText: (product.specifications || [])
            .map((item) => `${item.label}: ${item.value}`)
            .join("\n"),
          isFeatured: Boolean(product.isFeatured),
        });

        setDetails(product.categoryDetails || {});
        setExistingImages(imageList);
      } catch (err) {
        if (!cancelled) {
          setError(
            err.response?.data?.message ||
              err.message ||
              "Unable to load product.",
          );
        }
      } finally {
        if (!cancelled) setFetching(false);
      }
    };

    loadProduct();

    return () => {
      cancelled = true;
    };
  }, [editId]);

  const updateForm = (e) => {
    const { name, value, type, checked } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const updateDetail = (e) => {
    setDetails((previous) => ({
      ...previous,
      [e.target.name]: e.target.value,
    }));
  };

  const handleCategoryChange = (e) => {
    setForm((previous) => ({
      ...previous,
      category: e.target.value,
    }));

    setDetails({});
  };

  // SELECT IMAGES
  const handleImageSelect = (e) => {
    const files = Array.from(e.target.files || []);
    setError("");

    if (!files.length) return;

    const totalCurrent = existingImages.length + selectedImages.length;
    const remainingSlots = 10 - totalCurrent;

    if (remainingSlots <= 0) {
      setError("Maximum 10 product images are allowed.");
      e.target.value = "";
      return;
    }

    const filesToAdd = files.slice(0, remainingSlots);
    const validImages = [];

    for (const file of filesToAdd) {
      if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
        setError("Only JPG, PNG and WEBP images are allowed.");
        continue;
      }

      if (file.size > 5 * 1024 * 1024) {
        setError(`${file.name} exceeds the 5 MB limit.`);
        continue;
      }

      validImages.push({
        file,
        preview: URL.createObjectURL(file),
        name: file.name,
      });
    }

    setSelectedImages((previous) => [...previous, ...validImages]);

    if (files.length > remainingSlots) {
      setError("Only 10 images are allowed. Extra images were ignored.");
    }

    e.target.value = "";
  };

  const removeExistingImage = (index) => {
    setExistingImages((previous) => previous.filter((_, i) => i !== index));
  };

  const removeSelectedImage = (index) => {
    setSelectedImages((previous) => {
      const image = previous[index];

      if (image) URL.revokeObjectURL(image.preview);

      return previous.filter((_, i) => i !== index);
    });
  };

  // CLOUDINARY UPLOAD
  const uploadImages = async () => {
    if (selectedImages.length === 0) return [];

    const uploadData = new FormData();

    selectedImages.forEach((image) => {
      uploadData.append("images", image.file);
    });

    const { data } = await api.post("/upload", uploadData);

    if (!data.success || !Array.isArray(data.images)) {
      throw new Error(data.message || "Image upload failed.");
    }

    return data.images;
  };

  // SAVE PRODUCT
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const requiredDetails = categoryFields[form.category] || [];

    const missingField = requiredDetails.find(
      (field) => !String(details[field.name] || "").trim(),
    );

    if (missingField) {
      setError(`Please enter ${missingField.label}.`);
      return;
    }

    if (existingImages.length + selectedImages.length > 10) {
      setError("Maximum 10 product images are allowed.");
      return;
    }

    setLoading(true);

    try {
      const uploadedImages = await uploadImages();

      const finalImages = [
        ...existingImages,
        ...uploadedImages.map((image) => ({
          url: image.url,
          publicId: image.publicId,
        })),
      ];

      const images = finalImages.map((image) => image.url);
      const imagePublicIds = finalImages.map((image) => image.publicId || "");

      const highlights = form.highlightsText
        .split("\n")
        .map((item) => item.trim())
        .filter(Boolean);

      const specifications = form.specificationsText
        .split("\n")
        .map((line) => {
          const [label, ...value] = line.split(":");

          return {
            label: label.trim(),
            value: value.join(":").trim(),
          };
        })
        .filter((item) => item.label && item.value);

      const payload = {
        name: form.name.trim(),
        description: form.description.trim(),
        category: form.category,
        price: Number(form.price),
        compareAtPrice:
          form.compareAtPrice === "" ? null : Number(form.compareAtPrice),
        metal: form.metal,
        purity: form.purity,
        grossWeight: form.grossWeight === "" ? null : Number(form.grossWeight),
        netWeight: form.netWeight === "" ? null : Number(form.netWeight),
        stock: Number(form.stock),
        images,
        imagePublicIds,
        thumbnail: images[0] || "",
        thumbnailPublicId: imagePublicIds[0] || "",
        highlights,
        specifications,
        categoryDetails: details,
        isFeatured: form.isFeatured,
      };

      if (isEditMode) {
        await api.patch(`/products/${editId}`, payload);
        alert("Product updated successfully!");
      } else {
        await api.post("/products", payload);
        alert("Product added successfully!");
      }

      navigate("/products");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.message ||
          `Unable to ${isEditMode ? "update" : "add"} product.`,
      );
    } finally {
      setLoading(false);
    }
  };

  if (fetching) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="flex items-center gap-3 text-[#8c7049]">
          <Loader2 className="animate-spin" size={22} />
          <span className="text-sm font-medium">
            Loading product details...
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f8f6f2] px-4 py-7 text-[#382d25] sm:px-7 lg:px-9">
      {/* PAGE HEADER */}
      <div className="mb-7 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
        <div>
          <button
            type="button"
            onClick={() => navigate("/products")}
            className="mb-5 inline-flex items-center gap-2 text-sm font-medium text-[#987743] transition hover:text-[#382d25]"
          >
            <ArrowLeft size={17} />
            Back to Products
          </button>

          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#aa8952]/10 text-[#aa8952]">
              <Gem size={25} />
            </div>

            <div>
              <h1 className="font-serif text-3xl font-medium tracking-tight sm:text-4xl">
                {isEditMode ? "Edit Product" : "Add New Product"}
              </h1>

              <p className="mt-1 text-sm text-[#898078]">
                {isEditMode
                  ? "Update your jewellery catalogue."
                  : "Add a beautiful piece to your jewellery collection."}
              </p>
            </div>
          </div>
        </div>

        <div className="hidden items-center gap-2 rounded-full border border-[#e8dfd1] bg-white px-4 py-2 text-xs font-medium text-[#8c7049] sm:flex">
          <span className="h-2 w-2 rounded-full bg-[#aa8952]" />
          D'Tarang Jewellery Collection
        </div>
      </div>

      <form onSubmit={handleSubmit} className="mx-auto max-w-6xl">
        {/* BASIC INFORMATION */}
        <section className={sectionClass}>
          <div className="mb-6 flex items-center gap-3 border-b border-[#f0ebe4] pb-4">
            <Package className="text-[#aa8952]" size={22} />
            <div>
              <h2 className="font-serif text-xl font-medium">
                Basic Product Information
              </h2>
              <p className="mt-1 text-xs text-[#958b80]">
                Enter the essential product details.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <div>
              <label className={labelClass}>Product Name *</label>
              <input
                name="name"
                value={form.name}
                onChange={updateForm}
                placeholder="Enter product name"
                className={inputClass}
                required
              />
            </div>

            <div>
              <label className={labelClass}>Category *</label>
              <select
                name="category"
                value={form.category}
                onChange={handleCategoryChange}
                className={inputClass}
              >
                {categories.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-2">
              <label className={labelClass}>Description *</label>
              <textarea
                name="description"
                value={form.description}
                onChange={updateForm}
                rows="4"
                placeholder="Describe your jewellery product..."
                className={`${inputClass} min-h-28 resize-y`}
                required
              />
            </div>
          </div>
        </section>

        {/* PRICING */}
        <section className={sectionClass}>
          <div className="mb-6 flex items-center gap-3 border-b border-[#f0ebe4] pb-4">
            <IndianRupee className="text-[#aa8952]" size={22} />
            <div>
              <h2 className="font-serif text-xl font-medium">
                Pricing and Stock
              </h2>
              <p className="mt-1 text-xs text-[#958b80]">
                Set your selling price and available quantity.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
            <div>
              <label className={labelClass}>Selling Price (₹) *</label>
              <input
                type="number"
                min="0"
                name="price"
                value={form.price}
                onChange={updateForm}
                placeholder="Enter selling price"
                className={inputClass}
                required
              />
            </div>

            <div>
              <label className={labelClass}>Compare-at Price (₹)</label>
              <input
                type="number"
                min="0"
                name="compareAtPrice"
                value={form.compareAtPrice}
                onChange={updateForm}
                placeholder="Original price"
                className={inputClass}
              />
            </div>

            <div>
              <label className={labelClass}>Stock Quantity *</label>
              <input
                type="number"
                min="0"
                step="1"
                name="stock"
                value={form.stock}
                onChange={updateForm}
                placeholder="Available stock"
                className={inputClass}
                required
              />
            </div>
          </div>
        </section>

        {/* METAL DETAILS */}
        <section className={sectionClass}>
          <div className="mb-6 flex items-center gap-3 border-b border-[#f0ebe4] pb-4">
            <Gem className="text-[#aa8952]" size={22} />
            <div>
              <h2 className="font-serif text-xl font-medium">
                Metal and Weight Details
              </h2>
              <p className="mt-1 text-xs text-[#958b80]">
                Specify the material, purity and weight.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label className={labelClass}>Metal</label>
              <select
                name="metal"
                value={form.metal}
                onChange={updateForm}
                className={inputClass}
              >
                <option>Gold</option>
                <option>Silver</option>
                <option>Platinum</option>
                <option>Rose Gold</option>
                <option>White Gold</option>
              </select>
            </div>

            <div>
              <label className={labelClass}>Purity</label>
              <select
                name="purity"
                value={form.purity}
                onChange={updateForm}
                className={inputClass}
              >
                <option>18K</option>
                <option>22K</option>
                <option>24K</option>
                <option>925 Silver</option>
                <option>Platinum</option>
              </select>
            </div>

            <div>
              <label className={labelClass}>Gross Weight (grams)</label>
              <input
                type="number"
                step="0.01"
                min="0"
                name="grossWeight"
                value={form.grossWeight}
                onChange={updateForm}
                placeholder="0.00"
                className={inputClass}
              />
            </div>

            <div>
              <label className={labelClass}>Net Weight (grams)</label>
              <input
                type="number"
                step="0.01"
                min="0"
                name="netWeight"
                value={form.netWeight}
                onChange={updateForm}
                placeholder="0.00"
                className={inputClass}
              />
            </div>
          </div>
        </section>

        {/* CATEGORY DETAILS */}
        <section className={sectionClass}>
          <div className="mb-6 border-b border-[#f0ebe4] pb-4">
            <h2 className="font-serif text-xl font-medium">
              {form.category} Specific Details
            </h2>
            <p className="mt-1 text-xs text-[#958b80]">
              These fields depend on your selected category.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {(categoryFields[form.category] || []).map((field) => (
              <div key={field.name}>
                <label className={labelClass}>{field.label} *</label>
                <input
                  name={field.name}
                  value={details[field.name] || ""}
                  onChange={updateDetail}
                  placeholder={field.placeholder}
                  className={inputClass}
                  required
                />
              </div>
            ))}
          </div>
        </section>

        {/* PRODUCT IMAGES */}
        <section className={sectionClass}>
          <div className="mb-6 flex items-center gap-3 border-b border-[#f0ebe4] pb-4">
            <Images className="text-[#aa8952]" size={22} />
            <div>
              <h2 className="font-serif text-xl font-medium">Product Images</h2>
              <p className="mt-1 text-xs text-[#958b80]">
                Upload high-quality product photographs.
              </p>
            </div>
          </div>

          <div className="rounded-xl border-2 border-dashed border-[#d9c8a9] bg-[#fcfaf6] p-7 text-center transition hover:border-[#aa8952] hover:bg-[#faf6ed]">
            <label
              htmlFor="product-images"
              className="flex cursor-pointer flex-col items-center"
            >
              <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-[#aa8952]/10 text-[#aa8952]">
                <UploadCloud size={28} />
              </div>

              <span className="text-sm font-semibold text-[#49372b]">
                Click to select product images
              </span>

              <span className="mt-2 text-xs text-[#958b80]">
                JPG, PNG or WEBP · Maximum 5 MB each · Up to 10 images
              </span>

              <input
                id="product-images"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                multiple
                onChange={handleImageSelect}
                disabled={loading}
                className="hidden"
              />
            </label>
          </div>

          {(existingImages.length > 0 || selectedImages.length > 0) && (
            <div className="mt-6">
              <div className="mb-4 flex items-center justify-between">
                <h3 className="text-sm font-semibold text-[#49372b]">
                  Selected Product Images
                </h3>

                <span className="rounded-full bg-[#f5efe4] px-3 py-1 text-xs font-semibold text-[#8c7049]">
                  {existingImages.length + selectedImages.length}/10
                </span>
              </div>

              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
                {existingImages.map((image, index) => (
                  <div
                    key={`existing-${image.publicId || image.url}-${index}`}
                    className="group relative overflow-hidden rounded-xl border border-[#e8e0d5] bg-[#faf9f6]"
                  >
                    <img
                      src={image.url}
                      alt="Existing product"
                      className="h-36 w-full object-contain p-2"
                    />

                    {index === 0 && (
                      <span className="absolute bottom-0 left-0 right-0 bg-[#49372b] py-1.5 text-center text-xs text-white">
                        Main Image
                      </span>
                    )}

                    <button
                      type="button"
                      onClick={() => removeExistingImage(index)}
                      disabled={loading}
                      className="absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-full bg-white text-red-500 shadow-md transition hover:bg-red-50"
                      aria-label="Remove existing image"
                    >
                      <X size={16} />
                    </button>
                  </div>
                ))}

                {selectedImages.map((image, index) => (
                  <div
                    key={`new-${image.name}-${index}`}
                    className="group relative overflow-hidden rounded-xl border border-[#e8e0d5] bg-[#faf9f6]"
                  >
                    <img
                      src={image.preview}
                      alt={image.name}
                      className="h-36 w-full object-contain p-2"
                    />

                    <span className="absolute bottom-0 left-0 right-0 bg-[#aa8952] py-1.5 text-center text-xs text-white">
                      New Image
                    </span>

                    <button
                      type="button"
                      onClick={() => removeSelectedImage(index)}
                      disabled={loading}
                      className="absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-full bg-white text-red-500 shadow-md transition hover:bg-red-50"
                      aria-label="Remove new image"
                    >
                      <X size={16} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {existingImages.length + selectedImages.length === 0 && (
            <div className="mt-4 flex items-center justify-center gap-2 text-xs text-[#958b80]">
              <ImagePlus size={16} />
              No product images selected.
            </div>
          )}
        </section>

        {/* HIGHLIGHTS AND SPECIFICATIONS */}
        <section className={sectionClass}>
          <div className="mb-6 flex items-center gap-3 border-b border-[#f0ebe4] pb-4">
            <FileText className="text-[#aa8952]" size={22} />
            <div>
              <h2 className="font-serif text-xl font-medium">
                Highlights and Specifications
              </h2>
              <p className="mt-1 text-xs text-[#958b80]">
                Add product features and detailed specifications.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5">
            <div>
              <label className={labelClass}>Product Highlights</label>
              <textarea
                name="highlightsText"
                value={form.highlightsText}
                onChange={updateForm}
                placeholder={"22K Gold\nHandcrafted design\nAntique finish"}
                rows="4"
                className={`${inputClass} resize-y`}
              />
              <p className="mt-2 text-xs text-[#958b80]">
                Enter one highlight per line.
              </p>
            </div>

            <div>
              <label className={labelClass}>Specifications</label>
              <textarea
                name="specificationsText"
                value={form.specificationsText}
                onChange={updateForm}
                placeholder={
                  "Occasion: Wedding\nFinish: Antique\nWarranty: 1 Year"
                }
                rows="4"
                className={`${inputClass} resize-y`}
              />
              <p className="mt-2 text-xs text-[#958b80]">
                Enter one specification per line in Label: Value format.
              </p>
            </div>
          </div>
        </section>

        {/* FEATURED PRODUCT */}
        <section className="mb-7 rounded-xl border border-[#e9dfce] bg-[#fcfaf6] p-5">
          <label className="flex cursor-pointer items-center gap-4">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-[#aa8952]/10 text-[#aa8952]">
              <Star size={21} />
            </div>

            <div className="flex-1">
              <span className="block text-sm font-semibold text-[#49372b]">
                Featured Product
              </span>
              <span className="mt-1 block text-xs text-[#958b80]">
                Display this product in your featured collection.
              </span>
            </div>

            <input
              type="checkbox"
              name="isFeatured"
              checked={form.isFeatured}
              onChange={updateForm}
              className="h-5 w-5 cursor-pointer accent-[#aa8952]"
            />
          </label>
        </section>

        {/* ERROR MESSAGE */}
        {error && (
          <div className="mb-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {/* FORM ACTIONS */}
        <div className="sticky bottom-0 z-10 flex flex-col-reverse gap-3 border-t border-[#e8e0d5] bg-[#f8f6f2]/95 py-5 backdrop-blur sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={() => navigate("/products")}
            disabled={loading}
            className="rounded-lg border border-[#dcd3c6] bg-white px-7 py-3 text-sm font-semibold text-[#49372b] transition hover:border-[#aa8952] hover:bg-[#fcfaf6] disabled:cursor-not-allowed disabled:opacity-60"
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#aa8952] px-8 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#8c6d3d] hover:shadow-md disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? (
              <Loader2 size={18} className="animate-spin" />
            ) : (
              <Save size={18} />
            )}

            {loading
              ? "Saving Product..."
              : isEditMode
                ? "Update Product"
                : "Save Product"}
          </button>
        </div>
      </form>
    </div>
  );
}

export default AddProduct;
