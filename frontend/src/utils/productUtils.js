export const getProductsFromResponse = (response) => {
  const data = response?.data;

  if (Array.isArray(data?.products)) return data.products;
  if (Array.isArray(data?.data?.products)) return data.data.products;
  if (Array.isArray(data)) return data;

  return [];
};

export const normalizeProduct = (item) => {
  const id = String(item?._id || item?.id || "");

  const images = [
    item?.thumbnail,
    ...(Array.isArray(item?.images) ? item.images : []),
  ].filter((image) => typeof image === "string" && image.trim());

  const uniqueImages = [...new Set(images)];

  const price = Number(item?.price || 0);
  const comparePrice = Number(item?.compareAtPrice || 0);

  const discount =
    comparePrice > price && price > 0
      ? Math.round(((comparePrice - price) / comparePrice) * 100)
      : 0;

  const details = item?.categoryDetails || {};

  return {
    ...item,

    id,
    _id: id,

    slug: item?.slug || "",

    name: item?.name || "Jewellery Product",

    category: item?.category || "",

    price,

    oldPrice: comparePrice > price ? comparePrice : 0,

    discount,

    image: uniqueImages[0] || "",

    images: uniqueImages,

    description: item?.description || "",

    metal: item?.metal || "Gold",

    purity: item?.purity || "",

    weight: item?.grossWeight ?? item?.netWeight ?? "",

    grossWeight: item?.grossWeight ?? null,

    netWeight: item?.netWeight ?? null,

    stock: Number(item?.stock || 0),

    stockQuantity: Number(item?.stock || 0),

    featured: Boolean(item?.isFeatured),

    isActive: item?.isActive,

    highlights: item?.highlights || [],

    specifications: item?.specifications || [],

    categoryDetails: details,
  };
};

export const getProductId = (product) =>
  String(product?._id || product?.id || "");

export const getProductSlug = (product) =>
  product?.slug || getProductId(product);
