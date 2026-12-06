import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Plus,
  Pencil,
  Trash2,
  Upload,
  Package,
  LayoutTemplate,
  LogOut,
  ExternalLink,
  X,
  Loader2,
  CheckCircle2,
  Shield,
} from "lucide-react";
import axiosClient, { extractApiError } from "../api/axiosClient";
import { useAppDispatch, useAppSelector } from "../store";
import { fetchCurrentStaff, logoutStaff } from "../store/slices/authSlice";
import { fetchCategories } from "../store/slices/categoriesSlice";
import type { Product } from "../types/product";

interface PromoItem {
  id: string;
  text: string;
  cta: string;
  category_slug: string;
  is_active: boolean;
  order: number;
}

interface HeroItem {
  id: string;
  tab_label: string;
  eyebrow: string;
  line1: string;
  line2: string;
  accent: string;
  cta_text: string;
  category_slug: string;
  image_url: string;
  is_active: boolean;
  order: number;
}

const StaffDashboardPage: React.FC = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();

  const { user, token } = useAppSelector((state) => state.auth);
  const categories = useAppSelector((state) => state.categories.items);

  const [activeTab, setActiveTab] = useState<"products" | "content">(
    "products",
  );
  const [products, setProducts] = useState<Product[]>([]);
  const [promos, setPromos] = useState<PromoItem[]>([]);
  const [heroes, setHeroes] = useState<HeroItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState<string | null>(null);

  // Product Modal State
  const [modalOpen, setModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [saving, setSaving] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    name: "",
    category: "",
    price: "",
    stock_quantity: "10",
    image_url: "",
    description: "",
    is_active: true,
  });

  // New Promo Form State
  const [newPromo, setNewPromo] = useState({
    text: "",
    cta: "Shop Now",
    category_slug: "",
  });

  // New Hero Slide Form State
  const [newHero, setNewHero] = useState({
    tab_label: "",
    eyebrow: "NATURE'S WIG SHOP · 100% RAW VIRGIN HAIR",
    line1: "",
    line2: "",
    accent: "Naturally",
    cta_text: "Shop Collection",
    category_slug: "",
    image_url: "",
  });

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  useEffect(() => {
    if (!token) {
      navigate("/staff/login");
      return;
    }
    if (!user) {
      dispatch(fetchCurrentStaff())
        .unwrap()
        .catch(() => navigate("/staff/login"));
    }
  }, [token, user, dispatch, navigate]);

  const loadAllCmsData = async () => {
    setLoading(true);
    try {
      dispatch(fetchCategories());
      const [prodRes, promoRes, heroRes] = await Promise.all([
        axiosClient.get("/catalog/products/?page_size=100"),
        axiosClient.get("/catalog/promos/"),
        axiosClient.get("/catalog/hero-slides/"),
      ]);
      setProducts(prodRes.data.results || prodRes.data);
      setPromos(promoRes.data.results || promoRes.data);
      setHeroes(heroRes.data.results || heroRes.data);
    } catch (err) {
      showToast(extractApiError(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) {
      loadAllCmsData();
    }
  }, [token]);

  const openCreateModal = () => {
    setEditingProduct(null);
    setFormError(null);
    setFormData({
      name: "",
      category: categories[0]?.id || "",
      price: "",
      stock_quantity: "10",
      image_url: "",
      description: "",
      is_active: true,
    });
    setModalOpen(true);
  };

  const openEditModal = (product: Product) => {
    setEditingProduct(product);
    setFormError(null);
    setFormData({
      name: product.name,
      category: product.category,
      price: String(product.price),
      stock_quantity: String(product.stock_quantity),
      image_url: product.image_url || "",
      description: product.description || "",
      is_active: true,
    });
    setModalOpen(true);
  };

  const handleImageFileUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
    target: "product" | "hero",
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingImage(true);
    setFormError(null);
    try {
      const payload = new FormData();
      payload.append("image", file);
      const res = await axiosClient.post<{ image_url: string }>(
        "/catalog/upload-image/",
        payload,
        { headers: { "Content-Type": "multipart/form-data" } },
      );
      if (target === "product") {
        setFormData((prev) => ({ ...prev, image_url: res.data.image_url }));
      } else {
        setNewHero((prev) => ({ ...prev, image_url: res.data.image_url }));
      }
      showToast("Photo uploaded successfully!");
    } catch (err) {
      setFormError(extractApiError(err));
    } finally {
      setUploadingImage(false);
    }
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setFormError(null);
    try {
      const payload = {
        name: formData.name,
        category: formData.category,
        price: Number(formData.price),
        stock_quantity: Number(formData.stock_quantity),
        image_url: formData.image_url,
        description: formData.description,
        is_active: formData.is_active,
      };

      if (editingProduct) {
        await axiosClient.patch(
          `/catalog/products/${editingProduct.slug}/`,
          payload,
        );
        showToast("Product updated!");
      } else {
        await axiosClient.post("/catalog/products/", payload);
        showToast("New hair product published!");
      }

      setModalOpen(false);
      loadAllCmsData();
    } catch (err) {
      setFormError(extractApiError(err));
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteProduct = async (slug: string, name: string) => {
    if (!window.confirm(`Delete "${name}" from the storefront?`)) return;
    try {
      await axiosClient.delete(`/catalog/products/${slug}/`);
      setProducts((prev) => prev.filter((p) => p.slug !== slug));
      showToast("Product removed.");
    } catch (err) {
      showToast(extractApiError(err));
    }
  };

  const handleCreatePromo = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await axiosClient.post<PromoItem>("/catalog/promos/", {
        ...newPromo,
        is_active: true,
        order: promos.length,
      });
      setPromos((prev) => [...prev, res.data]);
      setNewPromo({ text: "", cta: "Shop Now", category_slug: "" });
      showToast("Promo ticker slide added!");
    } catch (err) {
      showToast(extractApiError(err));
    }
  };

  const handleDeletePromo = async (id: string) => {
    try {
      await axiosClient.delete(`/catalog/promos/${id}/`);
      setPromos((prev) => prev.filter((p) => p.id !== id));
      showToast("Promo removed.");
    } catch (err) {
      showToast(extractApiError(err));
    }
  };

  const handleCreateHero = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await axiosClient.post<HeroItem>("/catalog/hero-slides/", {
        ...newHero,
        is_active: true,
        order: heroes.length,
      });
      setHeroes((prev) => [...prev, res.data]);
      setNewHero({
        tab_label: "",
        eyebrow: "NATURE'S WIG SHOP · 100% RAW VIRGIN HAIR",
        line1: "",
        line2: "",
        accent: "Naturally",
        cta_text: "Shop Collection",
        category_slug: "",
        image_url: "",
      });
      showToast("Hero campaign slide published!");
    } catch (err) {
      showToast(extractApiError(err));
    }
  };

  const handleDeleteHero = async (id: string) => {
    try {
      await axiosClient.delete(`/catalog/hero-slides/${id}/`);
      setHeroes((prev) => prev.filter((h) => h.id !== id));
      showToast("Hero slide removed.");
    } catch (err) {
      showToast(extractApiError(err));
    }
  };

  return (
    <div className="min-h-screen bg-cream text-ink">
      {/* Top CMS Bar */}
      <header className="border-b border-ink/10 bg-white">
        <div className="mx-auto flex w-[90%] flex-wrap items-center justify-between gap-4 py-4">
          <div className="flex items-center gap-3">
            <span className="text-xl font-extrabold tracking-tighter text-ink">
              LUXE MOSS <span className="text-moss">CMS</span>
            </span>
            {user && (
              <span className="inline-flex items-center gap-1 rounded-pill bg-mint px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-moss-dark">
                <Shield className="h-3 w-3" />
                {user.is_superuser ? "Owner" : "Staff"} ·{" "}
                {user.email || user.username}
              </span>
            )}
          </div>

          <div className="flex items-center gap-3">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 rounded-xl border border-ink/15 bg-cream px-3.5 py-2 text-caption font-bold text-ink hover:bg-mint"
            >
              View Live Store
              <ExternalLink className="h-3.5 w-3.5" />
            </Link>
            <button
              type="button"
              onClick={() => {
                dispatch(logoutStaff());
                navigate("/staff/login");
              }}
              className="inline-flex items-center gap-1.5 rounded-xl bg-ink px-3.5 py-2 text-caption font-bold text-white hover:bg-coral"
            >
              <LogOut className="h-3.5 w-3.5" />
              Logout
            </button>
          </div>
        </div>
      </header>

      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-2 rounded-xl bg-moss-dark px-5 py-3 text-caption font-bold text-white shadow-xl">
          <CheckCircle2 className="h-4 w-4 text-sun" />
          {toast}
        </div>
      )}

      {/* Main 90% CMS Workspace */}
      <main className="mx-auto w-[90%] py-8">
        {/* Tab Switcher + Primary Action */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div className="inline-flex rounded-xl border border-ink/10 bg-white p-1 shadow-2xs">
            <button
              type="button"
              onClick={() => setActiveTab("products")}
              className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-caption font-extrabold transition-colors ${
                activeTab === "products"
                  ? "bg-moss text-white"
                  : "text-ink/70 hover:text-ink"
              }`}
            >
              <Package className="h-4 w-4" />
              Hair Catalog ({products.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("content")}
              className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-caption font-extrabold transition-colors ${
                activeTab === "content"
                  ? "bg-moss text-white"
                  : "text-ink/70 hover:text-ink"
              }`}
            >
              <LayoutTemplate className="h-4 w-4" />
              Banners &amp; Promo Ticker
            </button>
          </div>

          {activeTab === "products" && (
            <button
              type="button"
              onClick={openCreateModal}
              className="btn-primary gap-2"
            >
              <Plus className="h-4 w-4" />
              Add New Hair Product
            </button>
          )}
        </div>

        {/* TAB 1: PRODUCT & INVENTORY TABLE */}
        {activeTab === "products" && (
          <div className="overflow-hidden rounded-card border border-ink/10 bg-white shadow-sm">
            {loading ? (
              <div className="flex items-center justify-center py-16 text-moss">
                <Loader2 className="h-6 w-6 animate-spin" />
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-caption">
                  <thead className="border-b border-ink/10 bg-cream text-[11px] font-extrabold uppercase tracking-wider text-ink/60">
                    <tr>
                      <th className="px-5 py-3.5">Product</th>
                      <th className="px-5 py-3.5">Category</th>
                      <th className="px-5 py-3.5">Price (USD)</th>
                      <th className="px-5 py-3.5">Stock</th>
                      <th className="px-5 py-3.5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-ink/10">
                    {products.map((product) => (
                      <tr key={product.id} className="hover:bg-cream/50">
                        <td className="px-5 py-3.5">
                          <div className="flex items-center gap-3">
                            <img
                              src={
                                product.image_url ||
                                "https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=200&q=80"
                              }
                              alt={product.name}
                              className="h-12 w-10 rounded-lg bg-cream object-cover"
                            />
                            <div>
                              <p className="font-bold text-ink">
                                {product.name}
                              </p>
                              <p className="line-clamp-1 max-w-xs text-[11px] text-ink/55">
                                {product.description}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="px-5 py-3.5">
                          <span className="rounded-pill bg-mint px-2.5 py-1 text-[11px] font-bold text-moss-dark">
                            {product.category_name}
                          </span>
                        </td>
                        <td className="px-5 py-3.5 font-extrabold text-ink">
                          ${Number(product.price).toFixed(2)}
                        </td>
                        <td className="px-5 py-3.5">
                          {product.stock_quantity > 0 ? (
                            <span className="font-bold text-moss">
                              {product.stock_quantity} in stock
                            </span>
                          ) : (
                            <span className="rounded-pill bg-coral/15 px-2.5 py-0.5 text-[11px] font-bold text-coral">
                              Sold Out
                            </span>
                          )}
                        </td>
                        <td className="px-5 py-3.5 text-right">
                          <div className="inline-flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => openEditModal(product)}
                              aria-label="Edit product"
                              className="rounded-lg border border-ink/15 p-2 text-ink hover:bg-mint hover:text-moss-dark"
                            >
                              <Pencil className="h-4 w-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                handleDeleteProduct(product.slug, product.name)
                              }
                              aria-label="Delete product"
                              className="rounded-lg border border-ink/15 p-2 text-ink hover:bg-coral/15 hover:text-coral"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* TAB 2: STOREFRONT CONTENT (PROMO TICKER & HERO SLIDES) */}
        {activeTab === "content" && (
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
            {/* Left: Rotating Promo Ticker Manager */}
            <div className="rounded-card border border-ink/10 bg-white p-6 shadow-sm">
              <h2 className="text-title">Top Promo Ticker Announcements</h2>
              <p className="mt-1 text-caption text-ink/60">
                Messages rotate every 3.5 seconds under the main navigation bar.
              </p>

              <form
                onSubmit={handleCreatePromo}
                className="mt-4 space-y-3 border-b border-ink/10 pb-5"
              >
                <input
                  type="text"
                  required
                  value={newPromo.text}
                  onChange={(e) =>
                    setNewPromo((p) => ({ ...p, text: e.target.value }))
                  }
                  placeholder="e.g. Up to 30% Off Raw Vietnamese Bundles"
                  className="w-full rounded-xl border border-ink/20 px-3.5 py-2 text-caption"
                />
                <div className="grid grid-cols-2 gap-3">
                  <input
                    type="text"
                    required
                    value={newPromo.cta}
                    onChange={(e) =>
                      setNewPromo((p) => ({ ...p, cta: e.target.value }))
                    }
                    placeholder="Link label (e.g. Shop Sale)"
                    className="rounded-xl border border-ink/20 px-3.5 py-2 text-caption"
                  />
                  <select
                    value={newPromo.category_slug}
                    onChange={(e) =>
                      setNewPromo((p) => ({
                        ...p,
                        category_slug: e.target.value,
                      }))
                    }
                    className="rounded-xl border border-ink/20 px-3.5 py-2 text-caption"
                  >
                    <option value="">All Collections</option>
                    {categories.map((c) => (
                      <option key={c.id} value={c.slug}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
                <button
                  type="submit"
                  className="btn-primary w-full justify-center"
                >
                  Add Promo Slide
                </button>
              </form>

              <ul className="mt-4 divide-y divide-ink/10">
                {promos.map((promo) => (
                  <li
                    key={promo.id}
                    className="flex items-center justify-between gap-3 py-3 text-caption"
                  >
                    <div>
                      <p className="font-bold text-ink">{promo.text}</p>
                      <p className="text-[11px] text-moss">{promo.cta}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeletePromo(promo.id)}
                      className="rounded-lg p-1.5 text-ink/50 hover:bg-coral/15 hover:text-coral"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            {/* Right: Hero Campaign Slides Manager */}
            <div className="rounded-card border border-ink/10 bg-white p-6 shadow-sm">
              <h2 className="text-title">Hero Campaign Slides</h2>
              <p className="mt-1 text-caption text-ink/60">
                Full-width 90% campaign banners on the catalog homepage.
              </p>

              <form
                onSubmit={handleCreateHero}
                className="mt-4 space-y-3 border-b border-ink/10 pb-5"
              >
                <div className="grid grid-cols-2 gap-3">
                  <input
                    type="text"
                    required
                    value={newHero.tab_label}
                    onChange={(e) =>
                      setNewHero((h) => ({ ...h, tab_label: e.target.value }))
                    }
                    placeholder="Tab label (e.g. Raw Bundles)"
                    className="rounded-xl border border-ink/20 px-3.5 py-2 text-caption"
                  />
                  <input
                    type="text"
                    required
                    value={newHero.accent}
                    onChange={(e) =>
                      setNewHero((h) => ({ ...h, accent: e.target.value }))
                    }
                    placeholder="Script word (e.g. Naturally)"
                    className="rounded-xl border border-ink/20 px-3.5 py-2 text-caption"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <input
                    type="text"
                    required
                    value={newHero.line1}
                    onChange={(e) =>
                      setNewHero((h) => ({ ...h, line1: e.target.value }))
                    }
                    placeholder="Headline Line 1"
                    className="rounded-xl border border-ink/20 px-3.5 py-2 text-caption"
                  />
                  <input
                    type="text"
                    required
                    value={newHero.line2}
                    onChange={(e) =>
                      setNewHero((h) => ({ ...h, line2: e.target.value }))
                    }
                    placeholder="Headline Line 2"
                    className="rounded-xl border border-ink/20 px-3.5 py-2 text-caption"
                  />
                </div>

                <div className="flex gap-2">
                  <input
                    type="url"
                    required
                    value={newHero.image_url}
                    onChange={(e) =>
                      setNewHero((h) => ({ ...h, image_url: e.target.value }))
                    }
                    placeholder="Banner image URL or upload →"
                    className="flex-1 rounded-xl border border-ink/20 px-3.5 py-2 text-caption"
                  />
                  <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-cream px-3.5 py-2 text-caption font-bold text-ink hover:bg-mint">
                    <Upload className="h-4 w-4 text-moss" />
                    Upload
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleImageFileUpload(e, "hero")}
                      className="hidden"
                    />
                  </label>
                </div>

                <button
                  type="submit"
                  className="btn-primary w-full justify-center"
                >
                  Publish Hero Slide
                </button>
              </form>

              <ul className="mt-4 divide-y divide-ink/10">
                {heroes.map((slide) => (
                  <li
                    key={slide.id}
                    className="flex items-center justify-between gap-3 py-3 text-caption"
                  >
                    <div className="flex items-center gap-3">
                      <img
                        src={slide.image_url}
                        alt={slide.tab_label}
                        className="h-10 w-14 rounded-lg object-cover"
                      />
                      <div>
                        <p className="font-bold text-ink">
                          {slide.line1} {slide.line2}{" "}
                          <span className="text-coral">({slide.accent})</span>
                        </p>
                        <p className="text-[11px] text-ink/55">
                          Tab: {slide.tab_label}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteHero(slide.id)}
                      className="rounded-lg p-1.5 text-ink/50 hover:bg-coral/15 hover:text-coral"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </main>

      {/* CREATE / EDIT PRODUCT MODAL */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-ink/55 backdrop-blur-xs"
            onClick={() => setModalOpen(false)}
          />
          <div className="relative z-10 max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-card bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-ink/10 pb-4">
              <h2 className="text-title">
                {editingProduct
                  ? "Edit Hair Product"
                  : "Upload New Hair Product"}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg bg-cream p-1.5 text-ink hover:bg-mint"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {formError && (
              <div className="mt-4 rounded-xl bg-coral/10 p-3 text-caption font-semibold text-coral">
                {formError}
              </div>
            )}

            <form onSubmit={handleSaveProduct} className="mt-4 space-y-4">
              <div>
                <label className="block text-caption font-bold text-ink">
                  Product Title
                </label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) =>
                    setFormData((f) => ({ ...f, name: e.target.value }))
                  }
                  placeholder='e.g. 24" Raw Vietnamese Body Wave 13x6 HD Wig'
                  className="mt-1 w-full rounded-xl border border-ink/20 px-3.5 py-2.5 text-caption"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <label className="block text-caption font-bold text-ink">
                    Category
                  </label>
                  <select
                    required
                    value={formData.category}
                    onChange={(e) =>
                      setFormData((f) => ({ ...f, category: e.target.value }))
                    }
                    className="mt-1 w-full rounded-xl border border-ink/20 px-3 py-2.5 text-caption"
                  >
                    <option value="" disabled>
                      Select...
                    </option>
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-caption font-bold text-ink">
                    Price (USD)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="1"
                    required
                    value={formData.price}
                    onChange={(e) =>
                      setFormData((f) => ({ ...f, price: e.target.value }))
                    }
                    placeholder="285.00"
                    className="mt-1 w-full rounded-xl border border-ink/20 px-3.5 py-2.5 text-caption"
                  />
                </div>

                <div>
                  <label className="block text-caption font-bold text-ink">
                    Stock Qty
                  </label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={formData.stock_quantity}
                    onChange={(e) =>
                      setFormData((f) => ({
                        ...f,
                        stock_quantity: e.target.value,
                      }))
                    }
                    className="mt-1 w-full rounded-xl border border-ink/20 px-3.5 py-2.5 text-caption"
                  />
                </div>
              </div>

              {/* Photo Upload + URL */}
              <div>
                <label className="block text-caption font-bold text-ink">
                  Product Photo (Upload file or paste URL)
                </label>
                <div className="mt-1 flex gap-2">
                  <input
                    type="url"
                    value={formData.image_url}
                    onChange={(e) =>
                      setFormData((f) => ({ ...f, image_url: e.target.value }))
                    }
                    placeholder="https://..."
                    className="flex-1 rounded-xl border border-ink/20 px-3.5 py-2.5 text-caption"
                  />
                  <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-mint px-4 py-2.5 text-caption font-bold text-moss-dark hover:bg-moss hover:text-white">
                    {uploadingImage ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Upload className="h-4 w-4" />
                    )}
                    Upload Photo
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleImageFileUpload(e, "product")}
                      className="hidden"
                    />
                  </label>
                </div>
                {formData.image_url && (
                  <img
                    src={formData.image_url}
                    alt="Preview"
                    className="mt-3 h-28 w-24 rounded-xl border border-ink/10 object-cover"
                  />
                )}
              </div>

              <div>
                <label className="block text-caption font-bold text-ink">
                  Description &amp; Lace/Texture Specs
                </label>
                <textarea
                  rows={3}
                  required
                  value={formData.description}
                  onChange={(e) =>
                    setFormData((f) => ({ ...f, description: e.target.value }))
                  }
                  placeholder="100% single-donor raw Vietnamese hair, 180% density, pre-plucked HD lace..."
                  className="mt-1 w-full rounded-xl border border-ink/20 px-3.5 py-2.5 text-caption"
                />
              </div>

              <div className="flex justify-end gap-3 border-t border-ink/10 pt-4">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-xl border border-ink/15 px-4 py-2.5 text-caption font-bold text-ink hover:bg-cream"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving || uploadingImage}
                  className="btn-primary px-6 py-2.5"
                >
                  {saving
                    ? "Saving..."
                    : editingProduct
                      ? "Save Changes"
                      : "Publish Product"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default StaffDashboardPage;
