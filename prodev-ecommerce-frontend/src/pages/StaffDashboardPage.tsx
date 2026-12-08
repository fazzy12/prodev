import React, { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Home,
  Package,
  Megaphone,
  ShoppingBag,
  Settings,
  Search,
  Upload,
  Plus,
  Pencil,
  Trash2,
  LogOut,
  ExternalLink,
  X,
  Loader2,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Archive,
  Sparkles,
  AlertTriangle,
  Menu,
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

type NavSection =
  | "home"
  | "upload"
  | "inventory"
  | "marketing"
  | "orders"
  | "settings";

const DEFAULT_LENGTHS = ['14"', '18"', '22"', '26"'];
const DEFAULT_LACE_TYPES = ["13x4 HD Lace", "13x6 Deep HD", "5x5 Closure"];

const StaffDashboardPage: React.FC = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const { user, token } = useAppSelector((state) => state.auth);
  const categories = useAppSelector((state) => state.categories.items);

  // Navigation & Sidebar State
  const [activeNav, setActiveNav] = useState<NavSection>("upload");
  const [productMenuOpen, setProductMenuOpen] = useState(true);
  const [selectedCategoryFilter, setSelectedCategoryFilter] =
    useState<string>("all");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  // Data State
  const [products, setProducts] = useState<Product[]>([]);
  const [promos, setPromos] = useState<PromoItem[]>([]);
  const [heroes, setHeroes] = useState<HeroItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState<string | null>(null);

  // Quick Add Category State (inline inside Category dropdown)
  const [addingCategory, setAddingCategory] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState("");
  const [creatingCategory, setCreatingCategory] = useState(false);

  // Product Form State (Two-Column Studio)
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [saving, setSaving] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    name: "",
    category: "",
    price: "",
    currency: "USD",
    stock_quantity: "10",
    image_url: "",
    description: "",
    is_active: true,
  });

  // Interactive Variant Chips (Length & Lace Specs)
  const [lengths, setLengths] = useState<string[]>(DEFAULT_LENGTHS);
  const [newLength, setNewLength] = useState("");
  const [addingLength, setAddingLength] = useState(false);

  const [laceTypes, setLaceTypes] = useState<string[]>(DEFAULT_LACE_TYPES);
  const [newLace, setNewLace] = useState("");
  const [addingLace, setAddingLace] = useState(false);

  // Marketing Forms State
  const [newPromo, setNewPromo] = useState({
    text: "",
    cta: "Shop Now",
    category_slug: "",
  });

  const [newHero, setNewHero] = useState({
    tab_label: "",
    eyebrow: "LUXE MOSS HAIR · 100% RAW VIRGIN HAIR",
    line1: "",
    line2: "",
    accent: "Naturally",
    cta_text: "Shop Collection",
    category_slug: "",
    image_url: "",
  });

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3200);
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

  useEffect(() => {
    if (!formData.category && categories.length > 0 && !editingProduct) {
      setFormData((prev) => ({ ...prev, category: categories[0].id }));
    }
  }, [categories, formData.category, editingProduct]);

  const handleCreateCategory = async () => {
    const trimmed = newCategoryName.trim();
    if (!trimmed) return;
    setCreatingCategory(true);
    setFormError(null);
    try {
      const res = await axiosClient.post<{ id: string; name: string }>(
        "/catalog/categories/",
        { name: trimmed },
      );
      await dispatch(fetchCategories());
      setFormData((prev) => ({ ...prev, category: res.data.id }));
      setNewCategoryName("");
      setAddingCategory(false);
      showToast(`Category "${res.data.name}" added!`);
    } catch (err) {
      setFormError(extractApiError(err));
    } finally {
      setCreatingCategory(false);
    }
  };

  // Derived category counts for sidebar tree
  const categoryCounts = useMemo(() => {
    const map: Record<string, number> = {};
    for (const p of products) {
      map[p.category] = (map[p.category] || 0) + 1;
    }
    return map;
  }, [products]);

  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      const matchesCategory =
        selectedCategoryFilter === "all" ||
        p.category === selectedCategoryFilter;
      const matchesQuery =
        !searchQuery.trim() ||
        p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.category_name?.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesCategory && matchesQuery;
    });
  }, [products, selectedCategoryFilter, searchQuery]);

  const lowStockProducts = useMemo(
    () => products.filter((p) => p.stock_quantity <= 3),
    [products],
  );

  const resetProductForm = () => {
    setEditingProduct(null);
    setFormError(null);
    setLengths(DEFAULT_LENGTHS);
    setLaceTypes(DEFAULT_LACE_TYPES);
    setFormData({
      name: "",
      category: categories[0]?.id || "",
      price: "",
      currency: "USD",
      stock_quantity: "10",
      image_url: "",
      description: "",
      is_active: true,
    });
  };

  const startEditingProduct = (product: Product) => {
    setEditingProduct(product);
    setFormError(null);
    setFormData({
      name: product.name,
      category: product.category,
      price: String(product.price),
      currency: "USD",
      stock_quantity: String(product.stock_quantity),
      image_url: product.image_url || "",
      description: product.description || "",
      is_active: true,
    });
    setActiveNav("upload");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const uploadImageFile = async (file: File, target: "product" | "hero") => {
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
      showToast("Hair photo uploaded!");
    } catch (err) {
      setFormError(extractApiError(err));
    } finally {
      setUploadingImage(false);
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragActive(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      uploadImageFile(file, "product");
    }
  };

  const handleSaveProduct = async (
    e?: React.FormEvent,
    saveAsDraft = false,
  ) => {
    if (e) e.preventDefault();
    if (!formData.name.trim() || !formData.category || !formData.price) {
      setFormError("Please fill in Product Name, Category, and Pricing.");
      return;
    }

    setSaving(true);
    setFormError(null);
    try {
      const variantSummary =
        lengths.length || laceTypes.length
          ? `\n\nAvailable Lengths: ${lengths.join(", ")} | Lace Options: ${laceTypes.join(", ")}`
          : "";

      const cleanDesc = formData.description.includes("Available Lengths:")
        ? formData.description
        : `${formData.description.trim()}${variantSummary}`.trim();

      const payload = {
        name: formData.name.trim(),
        category: formData.category,
        price: Number(formData.price),
        stock_quantity: Number(formData.stock_quantity),
        image_url: formData.image_url,
        description: cleanDesc,
        is_active: !saveAsDraft,
      };

      if (editingProduct) {
        await axiosClient.patch(
          `/catalog/products/${editingProduct.slug}/`,
          payload,
        );
        showToast(
          saveAsDraft ? "Saved as archived draft." : "Hair unit updated!",
        );
      } else {
        await axiosClient.post("/catalog/products/", payload);
        showToast(
          saveAsDraft
            ? "Saved as archived draft."
            : "New hair product published to storefront!",
        );
      }

      resetProductForm();
      await loadAllCmsData();
      setActiveNav("inventory");
    } catch (err) {
      setFormError(extractApiError(err));
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteProduct = async (slug: string, name: string) => {
    if (!window.confirm(`Remove "${name}" from Luxe Moss Hair?`)) return;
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
      showToast("Promo ticker published!");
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
        eyebrow: "LUXE MOSS HAIR · 100% RAW VIRGIN HAIR",
        line1: "",
        line2: "",
        accent: "Naturally",
        cta_text: "Shop Collection",
        category_slug: "",
        image_url: "",
      });
      showToast("Hero campaign banner published!");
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

  const breadcrumbLabel: Record<NavSection, string> = {
    home: "Store Overview",
    upload: editingProduct ? "Edit Product" : "Product",
    inventory: "Product Catalog",
    marketing: "Storefront & Marketing",
    orders: "Orders & Payments",
    settings: "Store Settings",
  };

  const SidebarContent = () => (
    <div className="flex h-full flex-col justify-between bg-[#F6F5F0] px-4 py-6">
      <div>
        {/* Brand Logo Header */}
        <div className="mb-8 flex items-center gap-3 px-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-moss text-white shadow-xs">
            <Sparkles className="h-4 w-4" />
          </div>
          <div>
            <span className="text-[15px] font-extrabold tracking-tight text-ink">
              Nature&apos;s shop
              <sup className="ml-0.5 text-[9px] font-bold">®</sup>
            </span>
            <p className="text-[10px] font-bold uppercase tracking-widest text-moss">
              Studio CMS
            </p>
          </div>
        </div>

        {/* General Menu */}
        <p className="mb-2 px-3 text-[11px] font-bold uppercase tracking-wider text-ink/45">
          General Menu
        </p>

        <nav className="space-y-1">
          <button
            type="button"
            onClick={() => {
              setActiveNav("home");
              setMobileMenuOpen(false);
            }}
            className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] font-bold transition-colors ${
              activeNav === "home"
                ? "bg-white text-ink shadow-2xs"
                : "text-ink/70 hover:bg-white/60 hover:text-ink"
            }`}
          >
            <Home className="h-4 w-4 text-moss" />
            Home
          </button>

          {/* Expandable Product Tree */}
          <div>
            <button
              type="button"
              onClick={() => {
                setProductMenuOpen((o) => !o);
                setActiveNav("upload");
              }}
              className={`flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-[13px] font-bold transition-colors ${
                activeNav === "upload" || activeNav === "inventory"
                  ? "bg-white text-ink shadow-2xs"
                  : "text-ink/70 hover:bg-white/60 hover:text-ink"
              }`}
            >
              <span className="flex items-center gap-3">
                <Package className="h-4 w-4 text-moss" />
                Product
              </span>
              {productMenuOpen ? (
                <ChevronDown className="h-4 w-4 text-ink/50" />
              ) : (
                <ChevronRight className="h-4 w-4 text-ink/50" />
              )}
            </button>

            {productMenuOpen && (
              <div className="ml-5 mt-1.5 space-y-1 border-l border-ink/15 pl-3">
                <button
                  type="button"
                  onClick={() => {
                    resetProductForm();
                    setActiveNav("upload");
                    setMobileMenuOpen(false);
                  }}
                  className={`flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-[12px] font-bold transition-colors ${
                    activeNav === "upload"
                      ? "text-coral"
                      : "text-ink/65 hover:text-ink"
                  }`}
                >
                  <span>+ Upload Product</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setSelectedCategoryFilter("all");
                    setActiveNav("inventory");
                    setMobileMenuOpen(false);
                  }}
                  className={`flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-[12px] font-semibold transition-colors ${
                    activeNav === "inventory" &&
                    selectedCategoryFilter === "all"
                      ? "bg-white text-ink font-bold shadow-2xs"
                      : "text-ink/65 hover:text-ink"
                  }`}
                >
                  <span>All Hair Units</span>
                  <span className="rounded-md bg-ink/5 px-1.5 py-0.5 text-[10px] font-bold text-ink/60">
                    {products.length}
                  </span>
                </button>

                {categories.map((cat) => {
                  const isSelected =
                    activeNav === "inventory" &&
                    selectedCategoryFilter === cat.id;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => {
                        setSelectedCategoryFilter(cat.id);
                        setActiveNav("inventory");
                        setMobileMenuOpen(false);
                      }}
                      className={`flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-[12px] transition-colors ${
                        isSelected
                          ? "bg-white font-bold text-coral shadow-2xs"
                          : "font-medium text-ink/65 hover:text-ink"
                      }`}
                    >
                      <span className="truncate">{cat.name}</span>
                      <span
                        className={`ml-2 rounded-md px-1.5 py-0.5 text-[10px] font-bold ${
                          isSelected
                            ? "bg-coral/15 text-coral"
                            : "bg-ink/5 text-ink/55"
                        }`}
                      >
                        {categoryCounts[cat.id] || 0}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => {
              setActiveNav("marketing");
              setMobileMenuOpen(false);
            }}
            className={`flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-[13px] font-bold transition-colors ${
              activeNav === "marketing"
                ? "bg-white text-ink shadow-2xs"
                : "text-ink/70 hover:bg-white/60 hover:text-ink"
            }`}
          >
            <span className="flex items-center gap-3">
              <Megaphone className="h-4 w-4 text-moss" />
              Marketing &amp; Banners
            </span>
            <span className="rounded-md bg-mint px-1.5 py-0.5 text-[10px] font-extrabold text-moss-dark">
              {promos.length + heroes.length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveNav("orders");
              setMobileMenuOpen(false);
            }}
            className={`flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-[13px] font-bold transition-colors ${
              activeNav === "orders"
                ? "bg-white text-ink shadow-2xs"
                : "text-ink/70 hover:bg-white/60 hover:text-ink"
            }`}
          >
            <span className="flex items-center gap-3">
              <ShoppingBag className="h-4 w-4 text-moss" />
              Orders
            </span>
            <span className="rounded-md bg-ink/5 px-1.5 py-0.5 text-[10px] font-bold text-ink/50">
              Soon
            </span>
          </button>
        </nav>
      </div>

      {/* Bottom Store Section */}
      <div className="border-t border-ink/10 pt-4">
        <p className="mb-2 px-3 text-[11px] font-bold uppercase tracking-wider text-ink/45">
          Store Control
        </p>
        <button
          type="button"
          onClick={() => {
            setActiveNav("settings");
            setMobileMenuOpen(false);
          }}
          className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] font-bold transition-colors ${
            activeNav === "settings"
              ? "bg-white text-ink shadow-2xs"
              : "text-ink/70 hover:bg-white/60 hover:text-ink"
          }`}
        >
          <Settings className="h-4 w-4 text-moss" />
          Settings
        </button>

        <button
          type="button"
          onClick={() => {
            dispatch(logoutStaff());
            navigate("/staff/login");
          }}
          className="mt-1 flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] font-bold text-coral transition-colors hover:bg-coral/10"
        >
          <LogOut className="h-4 w-4" />
          Sign Out
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#F6F5F0] text-ink">
      {/* Desktop Left Sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-ink/10 lg:block">
        <div className="sticky top-0 h-screen overflow-y-auto">
          <SidebarContent />
        </div>
      </aside>

      {/* Mobile Sidebar Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-ink/40 backdrop-blur-xs"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative z-10 w-64 bg-[#F6F5F0] shadow-2xl">
            <SidebarContent />
          </div>
        </div>
      )}

      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-2 rounded-xl bg-moss-dark px-5 py-3 text-caption font-bold text-white shadow-xl">
          <CheckCircle2 className="h-4 w-4 text-sun" />
          {toast}
        </div>
      )}

      {/* Main White Workspace Card Container */}
      <div className="flex flex-1 flex-col p-2 sm:p-4">
        <div className="flex flex-1 flex-col rounded-2xl border border-ink/10 bg-white shadow-xs">
          {/* Top Utility Header */}
          <header className="flex flex-wrap items-center justify-between gap-4 border-b border-ink/10 px-6 py-3.5">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                className="rounded-lg border border-ink/15 p-2 text-ink lg:hidden"
                aria-label="Open menu"
              >
                <Menu className="h-4 w-4" />
              </button>
              <div className="flex items-center gap-2 text-[14px] font-bold text-ink">
                <Package className="h-4 w-4 text-moss" />
                <span>{breadcrumbLabel[activeNav]}</span>
              </div>
            </div>

            <div className="flex items-center gap-3">
              {/* Quick Catalog Search */}
              <div className="relative hidden sm:block">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink/45" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    if (activeNav !== "inventory") setActiveNav("inventory");
                  }}
                  placeholder="Search wigs & bundles..."
                  className="w-56 rounded-xl border border-ink/10 bg-[#F6F5F0] py-1.5 pl-8 pr-10 text-[12px] text-ink placeholder:text-ink/45 focus:border-moss focus:bg-white focus:outline-none"
                />
                <span className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 rounded bg-white px-1.5 py-0.5 text-[10px] font-bold text-ink/45">
                  ⌘K
                </span>
              </div>

              <Link
                to="/"
                className="inline-flex items-center gap-1.5 rounded-xl border border-ink/15 px-3 py-1.5 text-[12px] font-bold text-ink transition-colors hover:bg-cream"
              >
                Live Store
                <ExternalLink className="h-3.5 w-3.5 text-moss" />
              </Link>

              {/* Profile Badge */}
              {user && (
                <div className="flex items-center gap-2.5 rounded-xl border border-ink/10 bg-[#F6F5F0]/70 px-3 py-1.5">
                  <div className="flex h-7 w-7 items-center justify-center rounded-full bg-moss text-[11px] font-extrabold text-white uppercase">
                    {(user.username || user.email || "O").slice(0, 2)}
                  </div>
                  <div className="hidden text-left md:block">
                    <p className="text-[12px] font-extrabold leading-none text-ink">
                      {user.username || "Owner"}{" "}
                      <span className="ml-1 rounded bg-mint px-1.5 py-0.5 text-[9px] font-extrabold uppercase text-moss-dark">
                        {user.is_superuser ? "Owner" : "Staff"}
                      </span>
                    </p>
                    <p className="mt-0.5 text-[10px] text-ink/55">
                      {user.email}
                    </p>
                  </div>
                </div>
              )}
            </div>
          </header>

          {/* WORKSPACE VIEW 1: UPLOAD / EDIT PRODUCT STUDIO */}
          {activeNav === "upload" && (
            <div className="flex-1 p-6 sm:p-8">
              {/* Page Title & Action Buttons */}
              <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h1 className="text-2xl font-extrabold tracking-tight text-ink">
                    {editingProduct
                      ? `Edit: ${editingProduct.name}`
                      : "Upload Product"}
                  </h1>
                  <p className="mt-1 text-caption text-ink/60">
                    Seamlessly upload, manage, and publish hair units to Luxe
                    Moss Hair.
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  {editingProduct && (
                    <button
                      type="button"
                      onClick={resetProductForm}
                      className="rounded-xl border border-ink/15 px-4 py-2.5 text-caption font-bold text-ink hover:bg-cream"
                    >
                      + New Unit
                    </button>
                  )}
                  <button
                    type="button"
                    disabled={saving || uploadingImage}
                    onClick={() => handleSaveProduct(undefined, true)}
                    className="inline-flex items-center gap-2 rounded-xl border border-ink/15 bg-white px-4 py-2.5 text-caption font-bold text-ink transition-colors hover:bg-cream"
                  >
                    <Archive className="h-4 w-4 text-ink/60" />
                    Archive Product
                  </button>
                  <button
                    type="button"
                    disabled={saving || uploadingImage}
                    onClick={() => handleSaveProduct(undefined, false)}
                    className="inline-flex items-center gap-2 rounded-xl bg-coral px-5 py-2.5 text-caption font-extrabold text-white shadow-xs transition-opacity hover:opacity-95 disabled:opacity-50"
                  >
                    {saving ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Upload className="h-4 w-4" />
                    )}
                    {editingProduct ? "Save Changes" : "Upload Product"}
                  </button>
                </div>
              </div>

              {formError && (
                <div className="mb-5 rounded-xl border border-coral/30 bg-coral/10 px-4 py-3 text-caption font-semibold text-coral">
                  {formError}
                </div>
              )}

              {/* Outer Studio Card */}
              <div className="rounded-2xl border border-ink/10 bg-[#F6F5F0]/45 p-5 sm:p-6">
                <div className="mb-5">
                  <h2 className="text-[16px] font-extrabold text-ink">
                    {editingProduct
                      ? "Update Hair Unit Details"
                      : "Create Product"}
                  </h2>
                  <p className="text-[12px] text-ink/55">
                    Design and launch your luxury wigs and raw bundles with
                    ease.
                  </p>
                </div>

                {/* Two-Column Form Grid */}
                <form
                  onSubmit={(e) => handleSaveProduct(e, false)}
                  className="grid grid-cols-1 gap-6 lg:grid-cols-12"
                >
                  {/* LEFT COLUMN (7 cols): Name, Category, Description, Pricing, Stock */}
                  <div className="space-y-4 rounded-2xl border border-ink/10 bg-white p-5 lg:col-span-7">
                    <div>
                      <label className="block text-[12px] font-bold text-ink">
                        Product Name
                      </label>
                      <input
                        type="text"
                        required
                        value={formData.name}
                        onChange={(e) =>
                          setFormData((f) => ({ ...f, name: e.target.value }))
                        }
                        placeholder='e.g. 24" RAW VIETNAMESE BODY WAVE 13X6 HD WIG'
                        className="mt-1.5 w-full rounded-xl border border-ink/15 bg-white px-3.5 py-2.5 text-[13px] font-medium text-ink focus:border-moss focus:outline-none"
                      />
                    </div>

                    {/* Category Dropdown + Inline "+ New Category" */}
                    <div>
                      <div className="flex items-center justify-between">
                        <label className="block text-[12px] font-bold text-ink">
                          Category
                        </label>
                        <button
                          type="button"
                          onClick={() => setAddingCategory((v) => !v)}
                          className="inline-flex items-center gap-1 text-[11px] font-extrabold text-moss hover:text-moss-dark"
                        >
                          <Plus className="h-3 w-3" />
                          {addingCategory ? "Cancel" : "New Category"}
                        </button>
                      </div>

                      {addingCategory ? (
                        <div className="mt-1.5 flex items-center gap-2">
                          <input
                            type="text"
                            value={newCategoryName}
                            onChange={(e) => setNewCategoryName(e.target.value)}
                            placeholder="e.g. HD Lace Front Wigs"
                            className="flex-1 rounded-xl border border-moss bg-white px-3.5 py-2.5 text-[13px] font-medium text-ink focus:outline-none"
                          />
                          <button
                            type="button"
                            disabled={
                              creatingCategory || !newCategoryName.trim()
                            }
                            onClick={handleCreateCategory}
                            className="rounded-xl bg-moss px-4 py-2.5 text-[12px] font-extrabold text-white hover:bg-moss-dark disabled:opacity-50"
                          >
                            {creatingCategory ? "Saving..." : "Save"}
                          </button>
                        </div>
                      ) : (
                        <div className="relative mt-1.5">
                          <select
                            required
                            value={formData.category}
                            onChange={(e) =>
                              setFormData((f) => ({
                                ...f,
                                category: e.target.value,
                              }))
                            }
                            className="w-full appearance-none rounded-xl border border-ink/15 bg-white px-3.5 py-2.5 pr-10 text-[13px] font-medium text-ink focus:border-moss focus:outline-none"
                          >
                            <option value="" disabled>
                              {categories.length === 0
                                ? 'No categories yet — click "+ New Category"'
                                : "Select hair category..."}
                            </option>
                            {categories.map((cat) => (
                              <option key={cat.id} value={cat.id}>
                                {cat.name}
                              </option>
                            ))}
                          </select>
                          <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink/50" />
                        </div>
                      )}
                    </div>

                    <div>
                      <div className="flex items-center justify-between">
                        <label className="block text-[12px] font-bold text-ink">
                          Description
                        </label>
                        <span className="text-[11px] font-semibold text-ink/45">
                          {formData.description.length}/1000
                        </span>
                      </div>
                      <textarea
                        rows={4}
                        maxLength={1000}
                        required
                        value={formData.description}
                        onChange={(e) =>
                          setFormData((f) => ({
                            ...f,
                            description: e.target.value,
                          }))
                        }
                        placeholder="Single-donor 100% raw hair, ultra-thin Swiss HD lace that melts invisibly, pre-plucked hairline, zero shedding..."
                        className="mt-1.5 w-full rounded-xl border border-ink/15 bg-white px-3.5 py-2.5 text-[13px] leading-relaxed text-ink focus:border-moss focus:outline-none"
                      />
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <label className="block text-[12px] font-bold text-ink">
                          Pricing
                        </label>
                        <div className="mt-1.5 flex overflow-hidden rounded-xl border border-ink/15 bg-white focus-within:border-moss">
                          <input
                            type="number"
                            step="0.01"
                            min="1"
                            required
                            value={formData.price}
                            onChange={(e) =>
                              setFormData((f) => ({
                                ...f,
                                price: e.target.value,
                              }))
                            }
                            placeholder="285.00"
                            className="w-full px-3.5 py-2.5 text-[13px] font-bold text-ink focus:outline-none"
                          />
                          <select
                            value={formData.currency}
                            onChange={(e) =>
                              setFormData((f) => ({
                                ...f,
                                currency: e.target.value,
                              }))
                            }
                            className="border-l border-ink/10 bg-[#F6F5F0] px-3 text-[12px] font-bold text-ink/75 focus:outline-none"
                          >
                            <option value="USD">USD ($)</option>
                            <option value="NGN">NGN (₦)</option>
                          </select>
                        </div>
                      </div>

                      <div>
                        <label className="block text-[12px] font-bold text-ink">
                          Available Stock Units
                        </label>
                        <div className="mt-1.5 flex overflow-hidden rounded-xl border border-ink/15 bg-white focus-within:border-moss">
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
                            className="w-full px-3.5 py-2.5 text-[13px] font-bold text-ink focus:outline-none"
                          />
                          <span className="flex items-center border-l border-ink/10 bg-[#F6F5F0] px-3 text-[12px] font-bold text-ink/60">
                            Units
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* RIGHT COLUMN (5 cols): Drag-and-Drop Photo Zone + Hair Specs/Variants */}
                  <div className="space-y-4 rounded-2xl border border-ink/10 bg-white p-5 lg:col-span-5">
                    <div>
                      <label className="block text-[12px] font-bold text-ink">
                        Product Photos
                      </label>

                      <div
                        onDragOver={(e) => {
                          e.preventDefault();
                          setDragActive(true);
                        }}
                        onDragLeave={() => setDragActive(false)}
                        onDrop={handleDrop}
                        onClick={() => fileInputRef.current?.click()}
                        className={`mt-1.5 flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed px-4 py-7 text-center transition-colors ${
                          dragActive
                            ? "border-coral bg-coral/5"
                            : "border-coral/45 bg-[#F6F5F0]/50 hover:border-coral hover:bg-cream"
                        }`}
                      >
                        {uploadingImage ? (
                          <Loader2 className="h-6 w-6 animate-spin text-coral" />
                        ) : (
                          <Upload className="h-6 w-6 text-ink/70" />
                        )}
                        <p className="mt-2.5 text-[12px] font-bold text-ink">
                          Click to upload or drag and drop
                        </p>
                        <p className="mt-1 text-[11px] text-ink/50">
                          Max 10MB file size · PNG, JPG, or WEBP
                        </p>
                        <input
                          ref={fileInputRef}
                          type="file"
                          accept="image/*"
                          onChange={(e) => {
                            const f = e.target.files?.[0];
                            if (f) uploadImageFile(f, "product");
                          }}
                          className="hidden"
                        />
                      </div>

                      <input
                        type="url"
                        value={formData.image_url}
                        onChange={(e) =>
                          setFormData((f) => ({
                            ...f,
                            image_url: e.target.value,
                          }))
                        }
                        placeholder="Or paste hosted image URL..."
                        className="mt-2.5 w-full rounded-xl border border-ink/15 px-3 py-2 text-[12px] text-ink placeholder:text-ink/45 focus:border-moss focus:outline-none"
                      />

                      {formData.image_url && (
                        <div className="mt-3 flex items-center gap-2.5">
                          <div className="relative h-16 w-16 overflow-hidden rounded-xl border border-ink/15 bg-cream">
                            <img
                              src={formData.image_url}
                              alt="Uploaded preview"
                              className="h-full w-full object-cover"
                            />
                            <button
                              type="button"
                              onClick={() =>
                                setFormData((f) => ({ ...f, image_url: "" }))
                              }
                              aria-label="Remove image"
                              className="absolute right-1 top-1 flex h-4 w-4 items-center justify-center rounded-full bg-white/90 text-ink shadow-xs hover:bg-coral hover:text-white"
                            >
                              <X className="h-2.5 w-2.5" />
                            </button>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Variant / Hair Specs Section */}
                    <div className="border-t border-ink/10 pt-4">
                      <div className="flex items-center justify-between">
                        <span className="text-[13px] font-extrabold text-ink">
                          Hair Variants &amp; Specs
                        </span>
                      </div>

                      {/* Length Chips */}
                      <div className="mt-3 rounded-xl bg-[#F6F5F0]/80 p-3">
                        <p className="text-[11px] font-bold text-ink/65">
                          Length
                        </p>
                        <div className="mt-2 flex flex-wrap items-center gap-2">
                          {lengths.map((len) => (
                            <span
                              key={len}
                              className="inline-flex items-center gap-2 rounded-lg border border-ink/10 bg-white px-2.5 py-1 text-[12px] font-bold text-ink shadow-2xs"
                            >
                              {len}
                              <button
                                type="button"
                                onClick={() =>
                                  setLengths((prev) =>
                                    prev.filter((item) => item !== len),
                                  )
                                }
                                className="text-ink/45 hover:text-coral"
                              >
                                <X className="h-3 w-3" />
                              </button>
                            </span>
                          ))}

                          {addingLength ? (
                            <div className="inline-flex items-center gap-1">
                              <input
                                type="text"
                                value={newLength}
                                onChange={(e) => setNewLength(e.target.value)}
                                placeholder='28"'
                                className="w-14 rounded-lg border border-moss bg-white px-2 py-1 text-[12px] font-bold"
                              />
                              <button
                                type="button"
                                onClick={() => {
                                  if (newLength.trim()) {
                                    setLengths((p) => [...p, newLength.trim()]);
                                    setNewLength("");
                                  }
                                  setAddingLength(false);
                                }}
                                className="rounded-lg bg-moss px-2 py-1 text-[11px] font-bold text-white"
                              >
                                Add
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setAddingLength(true)}
                              className="flex h-7 w-7 items-center justify-center rounded-lg border border-ink/15 bg-white text-ink hover:bg-mint"
                              aria-label="Add length"
                            >
                              <Plus className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </div>
                      </div>

                      {/* Lace Type Chips */}
                      <div className="mt-3 rounded-xl bg-[#F6F5F0]/80 p-3">
                        <p className="text-[11px] font-bold text-ink/65">
                          Lace / Construction
                        </p>
                        <div className="mt-2 flex flex-wrap items-center gap-2">
                          {laceTypes.map((lace) => (
                            <span
                              key={lace}
                              className="inline-flex items-center gap-2 rounded-lg border border-ink/10 bg-white px-2.5 py-1 text-[12px] font-bold text-ink shadow-2xs"
                            >
                              {lace}
                              <button
                                type="button"
                                onClick={() =>
                                  setLaceTypes((prev) =>
                                    prev.filter((item) => item !== lace),
                                  )
                                }
                                className="text-ink/45 hover:text-coral"
                              >
                                <X className="h-3 w-3" />
                              </button>
                            </span>
                          ))}

                          {addingLace ? (
                            <div className="inline-flex items-center gap-1">
                              <input
                                type="text"
                                value={newLace}
                                onChange={(e) => setNewLace(e.target.value)}
                                placeholder="360 Lace"
                                className="w-24 rounded-lg border border-moss bg-white px-2 py-1 text-[12px] font-bold"
                              />
                              <button
                                type="button"
                                onClick={() => {
                                  if (newLace.trim()) {
                                    setLaceTypes((p) => [...p, newLace.trim()]);
                                    setNewLace("");
                                  }
                                  setAddingLace(false);
                                }}
                                className="rounded-lg bg-moss px-2 py-1 text-[11px] font-bold text-white"
                              >
                                Add
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setAddingLace(true)}
                              className="flex h-7 w-7 items-center justify-center rounded-lg border border-ink/15 bg-white text-ink hover:bg-mint"
                              aria-label="Add lace option"
                            >
                              <Plus className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </form>
              </div>
            </div>
          )}

          {/* WORKSPACE VIEW 2: ALL INVENTORY / CATEGORY TABLE */}
          {activeNav === "inventory" && (
            <div className="flex-1 p-6 sm:p-8">
              <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h1 className="text-2xl font-extrabold tracking-tight text-ink">
                    {selectedCategoryFilter === "all"
                      ? "All Hair Inventory"
                      : categories.find((c) => c.id === selectedCategoryFilter)
                          ?.name || "Category Inventory"}
                  </h1>
                  <p className="mt-1 text-caption text-ink/60">
                    Showing {filteredProducts.length} unit
                    {filteredProducts.length === 1 ? "" : "s"} in your catalog.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  {/* Category Filter Dropdown */}
                  <div className="relative">
                    <select
                      value={selectedCategoryFilter}
                      onChange={(e) =>
                        setSelectedCategoryFilter(e.target.value)
                      }
                      aria-label="Filter by hair category"
                      className="appearance-none rounded-xl border border-ink/15 bg-white py-2.5 pl-3.5 pr-9 text-caption font-bold text-ink focus:border-moss focus:outline-none"
                    >
                      <option value="all">
                        All Categories ({products.length})
                      </option>
                      {categories.map((cat) => (
                        <option key={cat.id} value={cat.id}>
                          {cat.name} ({categoryCounts[cat.id] || 0})
                        </option>
                      ))}
                    </select>
                    <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink/50" />
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      resetProductForm();
                      setActiveNav("upload");
                    }}
                    className="inline-flex items-center gap-2 rounded-xl bg-coral px-5 py-2.5 text-caption font-extrabold text-white shadow-xs hover:opacity-95"
                  >
                    <Plus className="h-4 w-4" />
                    Upload New Hair Unit
                  </button>
                </div>
              </div>

              <div className="overflow-hidden rounded-2xl border border-ink/10 bg-white">
                {loading ? (
                  <div className="flex items-center justify-center py-16 text-moss">
                    <Loader2 className="h-6 w-6 animate-spin" />
                  </div>
                ) : filteredProducts.length === 0 ? (
                  <div className="py-16 text-center">
                    <p className="text-body font-bold text-ink">
                      No hair units found in this view.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        resetProductForm();
                        setActiveNav("upload");
                      }}
                      className="mt-3 inline-flex items-center gap-2 rounded-xl bg-moss px-4 py-2 text-caption font-bold text-white"
                    >
                      <Plus className="h-4 w-4" />
                      Add First Product
                    </button>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-caption">
                      <thead className="border-b border-ink/10 bg-[#F6F5F0] text-[11px] font-extrabold uppercase tracking-wider text-ink/60">
                        <tr>
                          <th className="px-5 py-3.5">Hair Unit</th>
                          <th className="px-5 py-3.5">Category</th>
                          <th className="px-5 py-3.5">Price</th>
                          <th className="px-5 py-3.5">Stock</th>
                          <th className="px-5 py-3.5 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-ink/10">
                        {filteredProducts.map((product) => (
                          <tr
                            key={product.id}
                            className="hover:bg-[#F6F5F0]/50"
                          >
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
                                  onClick={() => startEditingProduct(product)}
                                  className="rounded-lg border border-ink/15 p-2 text-ink hover:bg-mint hover:text-moss-dark"
                                  aria-label="Edit product"
                                >
                                  <Pencil className="h-4 w-4" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleDeleteProduct(
                                      product.slug,
                                      product.name,
                                    )
                                  }
                                  className="rounded-lg border border-ink/15 p-2 text-ink hover:bg-coral/15 hover:text-coral"
                                  aria-label="Delete product"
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
            </div>
          )}

          {/* WORKSPACE VIEW 3: HOME / STORE OVERVIEW */}
          {activeNav === "home" && (
            <div className="flex-1 p-6 sm:p-8">
              <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h1 className="text-2xl font-extrabold tracking-tight text-ink">
                    Welcome back, {user?.username || "Owner"}
                  </h1>
                  <p className="mt-1 text-caption text-ink/60">
                    Quick snapshot of Luxe Moss Hair inventory and active
                    promotions.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    resetProductForm();
                    setActiveNav("upload");
                  }}
                  className="inline-flex items-center gap-2 rounded-xl bg-coral px-5 py-2.5 text-caption font-extrabold text-white"
                >
                  <Plus className="h-4 w-4" />
                  Upload Hair Unit
                </button>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="rounded-2xl border border-ink/10 bg-[#F6F5F0]/60 p-5">
                  <p className="text-[11px] font-extrabold uppercase tracking-wider text-ink/50">
                    Active Hair Units
                  </p>
                  <p className="mt-2 text-3xl font-extrabold text-ink">
                    {products.length}
                  </p>
                  <p className="mt-1 text-[12px] text-moss">
                    Across {categories.length} collections
                  </p>
                </div>

                <div className="rounded-2xl border border-ink/10 bg-[#F6F5F0]/60 p-5">
                  <p className="text-[11px] font-extrabold uppercase tracking-wider text-ink/50">
                    Low Stock Alerts
                  </p>
                  <p className="mt-2 text-3xl font-extrabold text-coral">
                    {lowStockProducts.length}
                  </p>
                  <p className="mt-1 text-[12px] text-ink/60">
                    Units with ≤ 3 left in stock
                  </p>
                </div>

                <div className="rounded-2xl border border-ink/10 bg-[#F6F5F0]/60 p-5">
                  <p className="text-[11px] font-extrabold uppercase tracking-wider text-ink/50">
                    Live Campaigns
                  </p>
                  <p className="mt-2 text-3xl font-extrabold text-moss">
                    {promos.length + heroes.length}
                  </p>
                  <p className="mt-1 text-[12px] text-ink/60">
                    {promos.length} ticker msgs · {heroes.length} hero banners
                  </p>
                </div>
              </div>

              {lowStockProducts.length > 0 && (
                <div className="mt-6 rounded-2xl border border-coral/25 bg-coral/5 p-5">
                  <div className="flex items-center gap-2 text-caption font-extrabold text-coral">
                    <AlertTriangle className="h-4 w-4" />
                    Units Needing Restock
                  </div>
                  <div className="mt-3 divide-y divide-ink/10">
                    {lowStockProducts.map((item) => (
                      <div
                        key={item.id}
                        className="flex items-center justify-between py-2.5 text-caption"
                      >
                        <span className="font-bold text-ink">{item.name}</span>
                        <div className="flex items-center gap-3">
                          <span className="font-bold text-coral">
                            {item.stock_quantity} left
                          </span>
                          <button
                            type="button"
                            onClick={() => startEditingProduct(item)}
                            className="rounded-lg bg-white px-2.5 py-1 text-[11px] font-bold text-ink shadow-2xs hover:bg-mint"
                          >
                            Restock
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* WORKSPACE VIEW 4: MARKETING & BANNERS */}
          {activeNav === "marketing" && (
            <div className="flex-1 p-6 sm:p-8">
              <div className="mb-6">
                <h1 className="text-2xl font-extrabold tracking-tight text-ink">
                  Marketing &amp; Storefront Banners
                </h1>
                <p className="mt-1 text-caption text-ink/60">
                  Update your rotating top announcement bar and homepage hero
                  slides.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                {/* Promo Ticker Card */}
                <div className="rounded-2xl border border-ink/10 bg-[#F6F5F0]/50 p-5">
                  <h2 className="text-[15px] font-extrabold text-ink">
                    Top Promo Ticker Slides
                  </h2>
                  <form onSubmit={handleCreatePromo} className="mt-4 space-y-3">
                    <input
                      type="text"
                      required
                      value={newPromo.text}
                      onChange={(e) =>
                        setNewPromo((p) => ({ ...p, text: e.target.value }))
                      }
                      placeholder="e.g. Free DHL Express Shipping on Orders Over $300"
                      className="w-full rounded-xl border border-ink/15 bg-white px-3.5 py-2.5 text-caption"
                    />
                    <div className="grid grid-cols-2 gap-3">
                      <input
                        type="text"
                        required
                        value={newPromo.cta}
                        onChange={(e) =>
                          setNewPromo((p) => ({ ...p, cta: e.target.value }))
                        }
                        placeholder="CTA Label"
                        className="rounded-xl border border-ink/15 bg-white px-3.5 py-2 text-caption"
                      />
                      <select
                        value={newPromo.category_slug}
                        onChange={(e) =>
                          setNewPromo((p) => ({
                            ...p,
                            category_slug: e.target.value,
                          }))
                        }
                        className="rounded-xl border border-ink/15 bg-white px-3.5 py-2 text-caption"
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
                      className="w-full rounded-xl bg-moss py-2.5 text-caption font-bold text-white hover:bg-moss-dark"
                    >
                      + Publish Promo Slide
                    </button>
                  </form>

                  <ul className="mt-5 divide-y divide-ink/10 rounded-xl border border-ink/10 bg-white px-4">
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
                          className="rounded-lg p-1.5 text-ink/45 hover:bg-coral/15 hover:text-coral"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Hero Slides Card */}
                <div className="rounded-2xl border border-ink/10 bg-[#F6F5F0]/50 p-5">
                  <h2 className="text-[15px] font-extrabold text-ink">
                    Homepage Hero Banners
                  </h2>
                  <form onSubmit={handleCreateHero} className="mt-4 space-y-3">
                    <div className="grid grid-cols-2 gap-3">
                      <input
                        type="text"
                        required
                        value={newHero.tab_label}
                        onChange={(e) =>
                          setNewHero((h) => ({
                            ...h,
                            tab_label: e.target.value,
                          }))
                        }
                        placeholder="Tab label (e.g. HD Wigs)"
                        className="rounded-xl border border-ink/15 bg-white px-3.5 py-2 text-caption"
                      />
                      <input
                        type="text"
                        required
                        value={newHero.accent}
                        onChange={(e) =>
                          setNewHero((h) => ({ ...h, accent: e.target.value }))
                        }
                        placeholder="Script word (e.g. Naturally)"
                        className="rounded-xl border border-ink/15 bg-white px-3.5 py-2 text-caption"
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
                        className="rounded-xl border border-ink/15 bg-white px-3.5 py-2 text-caption"
                      />
                      <input
                        type="text"
                        required
                        value={newHero.line2}
                        onChange={(e) =>
                          setNewHero((h) => ({ ...h, line2: e.target.value }))
                        }
                        placeholder="Headline Line 2"
                        className="rounded-xl border border-ink/15 bg-white px-3.5 py-2 text-caption"
                      />
                    </div>
                    <div className="flex gap-2">
                      <input
                        type="url"
                        required
                        value={newHero.image_url}
                        onChange={(e) =>
                          setNewHero((h) => ({
                            ...h,
                            image_url: e.target.value,
                          }))
                        }
                        placeholder="Banner image URL or upload →"
                        className="flex-1 rounded-xl border border-ink/15 bg-white px-3.5 py-2 text-caption"
                      />
                      <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-mint px-3.5 py-2 text-caption font-bold text-moss-dark hover:bg-moss hover:text-white">
                        <Upload className="h-4 w-4" />
                        Upload
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) => {
                            const f = e.target.files?.[0];
                            if (f) uploadImageFile(f, "hero");
                          }}
                          className="hidden"
                        />
                      </label>
                    </div>
                    <button
                      type="submit"
                      className="w-full rounded-xl bg-coral py-2.5 text-caption font-extrabold text-white"
                    >
                      + Publish Hero Banner
                    </button>
                  </form>

                  <ul className="mt-5 divide-y divide-ink/10 rounded-xl border border-ink/10 bg-white px-4">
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
                              {slide.line1} {slide.line2}
                            </p>
                            <p className="text-[11px] text-ink/55">
                              Tab: {slide.tab_label}
                            </p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleDeleteHero(slide.id)}
                          className="rounded-lg p-1.5 text-ink/45 hover:bg-coral/15 hover:text-coral"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          )}

          {/* WORKSPACE VIEW 5: ORDERS & PAYMENTS */}
          {activeNav === "orders" && (
            <div className="flex flex-1 flex-col items-center justify-center p-8 text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-mint text-moss-dark">
                <ShoppingBag className="h-6 w-6" />
              </div>
              <h2 className="mt-4 text-lg font-extrabold text-ink">
                Orders &amp; Paystack / Card Transactions
              </h2>
              <p className="mt-1 max-w-md text-caption text-ink/60">
                Ready for Phase 2: track Paystack, Verve, Visa, and Mastercard
                checkouts alongside international DHL/FedEx waybills right here.
              </p>
            </div>
          )}

          {/* WORKSPACE VIEW 6: STORE SETTINGS */}
          {activeNav === "settings" && (
            <div className="flex-1 p-6 sm:p-8">
              <h1 className="text-2xl font-extrabold tracking-tight text-ink">
                Storefront &amp; Team Settings
              </h1>
              <p className="mt-1 text-caption text-ink/60">
                Core configuration for Luxe Moss Hair global storefront.
              </p>

              <div className="mt-6 max-w-xl space-y-4 rounded-2xl border border-ink/10 bg-[#F6F5F0]/50 p-5 text-caption">
                <div className="flex items-center justify-between border-b border-ink/10 pb-3">
                  <span className="font-bold text-ink">Brand Name</span>
                  <span className="font-extrabold text-moss">
                    Luxe Moss Hair
                  </span>
                </div>
                <div className="flex items-center justify-between border-b border-ink/10 pb-3">
                  <span className="font-bold text-ink">
                    Supported Currencies
                  </span>
                  <span className="font-semibold text-ink/80">
                    USD ($) · NGN (₦)
                  </span>
                </div>
                <div className="flex items-center justify-between border-b border-ink/10 pb-3">
                  <span className="font-bold text-ink">Payment Gateways</span>
                  <span className="font-semibold text-ink/80">
                    Paystack · Verve · Visa · Mastercard
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="font-bold text-ink">Active Role</span>
                  <span className="rounded-pill bg-mint px-3 py-1 text-[11px] font-extrabold text-moss-dark">
                    {user?.is_superuser
                      ? "Store Owner (Full Access)"
                      : "Staff Editor"}
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default StaffDashboardPage;
