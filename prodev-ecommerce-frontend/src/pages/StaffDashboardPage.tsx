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
  Globe,
  CreditCard,
  Save,
} from "lucide-react";
import axiosClient, { extractApiError } from "../api/axiosClient";
import { useAppDispatch, useAppSelector } from "../store";
import { fetchCurrentStaff, logoutStaff } from "../store/slices/authSlice";
import { fetchCategories } from "../store/slices/categoriesSlice";
import type { Product, ProductOptionGroup } from "../types/product";
import BrandLogo from "../components/common/BrandLogo";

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

interface OrderItemRecord {
  id: string;
  product_name: string;
  selected_options: string;
  unit_price_ngn: string | number;
  weight_grams: number;
  quantity: number;
}

interface OrderRecord {
  id: string;
  order_number: string;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  shipping_zone_label: string;
  shipping_country: string;
  shipping_address: string;
  payment_method_label: string;
  payment_reference: string;
  total_weight_grams: number;
  subtotal_ngn: string | number;
  shipping_fee_ngn: string | number;
  total_ngn: string | number;
  status: string;
  items: OrderItemRecord[];
  created_at: string;
}

interface ShippingZoneRecord {
  id: string;
  name: string;
  rate_up_to_2kg: string | number;
  rate_above_2kg: string | number;
  is_active: boolean;
  order: number;
}

interface PaymentChannelRecord {
  id: string;
  name: string;
  account_number_or_handle: string;
  instructions: string;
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

  // Core CMS Data State
  const [products, setProducts] = useState<Product[]>([]);
  const [promos, setPromos] = useState<PromoItem[]>([]);
  const [heroes, setHeroes] = useState<HeroItem[]>([]);
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [shippingZones, setShippingZones] = useState<ShippingZoneRecord[]>([]);
  const [paymentChannels, setPaymentChannels] = useState<
    PaymentChannelRecord[]
  >([]);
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
    stock_quantity: "10",
    weight_grams: "300",
    image_url: "",
    description: "",
    processing_note: "",
    is_active: true,
  });

  // Multi-Image Gallery & Optional Social Video State
  const [galleryImages, setGalleryImages] = useState<string[]>([]);
  const [extraPhotoUrl, setExtraPhotoUrl] = useState("");
  const [videoUrl, setVideoUrl] = useState("");

  // Dynamic Option Groups State (100% staff-defined)
  const [optionGroups, setOptionGroups] = useState<ProductOptionGroup[]>([]);
  const [newGroupName, setNewGroupName] = useState("");
  const [newGroupReplacesBase, setNewGroupReplacesBase] = useState(true);
  const [addingGroup, setAddingGroup] = useState(false);
  const [choiceDrafts, setChoiceDrafts] = useState<
    Record<number, { label: string; price: string }>
  >({});

  // Marketing Forms State
  const [newPromo, setNewPromo] = useState({
    text: "",
    cta: "Shop Now",
    category_slug: "",
  });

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

  // Settings CRUD State (Owner-editable Shipping Zones & Payment Channels)
  const [newZone, setNewZone] = useState({
    name: "",
    rate_up_to_2kg: "",
    rate_above_2kg: "",
  });
  const [zoneEdits, setZoneEdits] = useState<
    Record<
      string,
      { name: string; rate_up_to_2kg: string; rate_above_2kg: string }
    >
  >({});

  const [newChannel, setNewChannel] = useState({
    name: "",
    account_number_or_handle: "",
    instructions: "",
  });
  const [channelEdits, setChannelEdits] = useState<
    Record<
      string,
      { name: string; account_number_or_handle: string; instructions: string }
    >
  >({});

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
      const [prodRes, promoRes, heroRes, orderRes, zoneRes, chanRes] =
        await Promise.all([
          axiosClient.get("/catalog/products/?page_size=100"),
          axiosClient.get("/catalog/promos/"),
          axiosClient.get("/catalog/hero-slides/"),
          axiosClient.get("/orders/"),
          axiosClient.get("/shipping-zones/"),
          axiosClient.get("/payment-channels/"),
        ]);

      setProducts(prodRes.data.results || prodRes.data);
      setPromos(promoRes.data.results || promoRes.data);
      setHeroes(heroRes.data.results || heroRes.data);
      setOrders(orderRes.data.results || orderRes.data);

      const loadedZones: ShippingZoneRecord[] =
        zoneRes.data.results || zoneRes.data;
      setShippingZones(loadedZones);
      const zMap: Record<
        string,
        { name: string; rate_up_to_2kg: string; rate_above_2kg: string }
      > = {};
      loadedZones.forEach((z) => {
        zMap[z.id] = {
          name: z.name,
          rate_up_to_2kg: String(z.rate_up_to_2kg),
          rate_above_2kg: String(z.rate_above_2kg),
        };
      });
      setZoneEdits(zMap);

      const loadedChannels: PaymentChannelRecord[] =
        chanRes.data.results || chanRes.data;
      setPaymentChannels(loadedChannels);
      const cMap: Record<
        string,
        { name: string; account_number_or_handle: string; instructions: string }
      > = {};
      loadedChannels.forEach((c) => {
        cMap[c.id] = {
          name: c.name,
          account_number_or_handle: c.account_number_or_handle,
          instructions: c.instructions,
        };
      });
      setChannelEdits(cMap);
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

  // Dynamic option group helpers
  const handleAddOptionGroup = () => {
    const name = newGroupName.trim();
    if (!name) return;
    setOptionGroups((prev) => [
      ...prev,
      {
        name,
        replaces_base_price: newGroupReplacesBase,
        choices: [],
      },
    ]);
    setNewGroupName("");
    setNewGroupReplacesBase(false);
    setAddingGroup(false);
  };

  const handleRemoveOptionGroup = (groupIdx: number) => {
    setOptionGroups((prev) => prev.filter((_, idx) => idx !== groupIdx));
  };

  const handleAddChoiceToGroup = (groupIdx: number) => {
    const draft = choiceDrafts[groupIdx];
    if (!draft || !draft.label.trim() || draft.price === "") return;
    const numericPrice = Number(draft.price);
    if (Number.isNaN(numericPrice) || numericPrice < 0) return;

    setOptionGroups((prev) =>
      prev.map((group, idx) =>
        idx === groupIdx
          ? {
              ...group,
              choices: [
                ...group.choices,
                { label: draft.label.trim(), price: numericPrice },
              ],
            }
          : group,
      ),
    );
    setChoiceDrafts((prev) => ({
      ...prev,
      [groupIdx]: { label: "", price: "" },
    }));
  };

  const handleRemoveChoiceFromGroup = (groupIdx: number, choiceIdx: number) => {
    setOptionGroups((prev) =>
      prev.map((group, idx) =>
        idx === groupIdx
          ? {
              ...group,
              choices: group.choices.filter((_, cIdx) => cIdx !== choiceIdx),
            }
          : group,
      ),
    );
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

  const pendingOrdersCount = useMemo(
    () => orders.filter((o) => o.status === "PENDING_VERIFICATION").length,
    [orders],
  );

  const computedStartingPrice = useMemo(() => {
    const baseGroup = optionGroups.find(
      (g) => g.replaces_base_price && g.choices.length > 0,
    );
    if (baseGroup) {
      return Math.min(...baseGroup.choices.map((c) => Number(c.price)));
    }
    return Number(formData.price) || 0;
  }, [optionGroups, formData.price]);

  const resetProductForm = () => {
    setEditingProduct(null);
    setFormError(null);
    setOptionGroups([]);
    setChoiceDrafts({});
    setGalleryImages([]);
    setExtraPhotoUrl("");
    setVideoUrl("");
    setFormData({
      name: "",
      category: categories[0]?.id || "",
      price: "",
      stock_quantity: "10",
      weight_grams: "300",
      image_url: "",
      description: "",
      processing_note: "",
      is_active: true,
    });
  };

  const startEditingProduct = (product: Product) => {
    setEditingProduct(product);
    setFormError(null);
    const existingGroups = product.customization_options?.option_groups || [];
    setOptionGroups(existingGroups);
    setChoiceDrafts({});

    const initialImgs = Array.from(
      new Set(
        [
          product.image_url,
          ...(product.customization_options?.gallery_images || []),
        ].filter((u): u is string => Boolean(u && u.trim())),
      ),
    );
    setGalleryImages(initialImgs);
    setExtraPhotoUrl("");
    setVideoUrl(product.customization_options?.video_url || "");

    setFormData({
      name: product.name,
      category: product.category,
      price: String(product.price),
      stock_quantity: String(product.stock_quantity),
      weight_grams: String(product.weight_grams ?? 300),
      image_url: initialImgs[0] || product.image_url || "",
      description: product.description || "",
      processing_note: product.customization_options?.processing_note || "",
      is_active: true,
    });
    setActiveNav("upload");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const uploadProductImages = async (files: FileList | File[]) => {
    const fileArray = Array.from(files);
    if (fileArray.length === 0) return;
    setUploadingImage(true);
    setFormError(null);
    try {
      const uploadedUrls: string[] = [];
      for (const file of fileArray) {
        const payload = new FormData();
        payload.append("image", file);
        const res = await axiosClient.post<{ image_url: string }>(
          "/catalog/upload-image/",
          payload,
          { headers: { "Content-Type": "multipart/form-data" } },
        );
        uploadedUrls.push(res.data.image_url);
      }
      setGalleryImages((prev) => {
        const next = Array.from(new Set([...prev, ...uploadedUrls]));
        setFormData((f) => ({ ...f, image_url: next[0] || "" }));
        return next;
      });
      showToast(
        uploadedUrls.length > 1
          ? `${uploadedUrls.length} hair photos uploaded!`
          : "Hair photo uploaded!",
      );
    } catch (err) {
      setFormError(extractApiError(err));
    } finally {
      setUploadingImage(false);
    }
  };

  const uploadHeroImage = async (file: File) => {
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
      setNewHero((prev) => ({ ...prev, image_url: res.data.image_url }));
      showToast("Banner photo uploaded!");
    } catch (err) {
      showToast(extractApiError(err));
    } finally {
      setUploadingImage(false);
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragActive(false);
    if (e.dataTransfer.files?.length) {
      uploadProductImages(e.dataTransfer.files);
    }
  };

  const handleSaveProduct = async (
    e?: React.FormEvent,
    saveAsDraft = false,
  ) => {
    if (e) e.preventDefault();
    if (!formData.name.trim() || !formData.category || !computedStartingPrice) {
      setFormError(
        "Please fill in Product Name, Category, and Pricing (or a base price option group).",
      );
      return;
    }

    setSaving(true);
    setFormError(null);
    try {
      const sanitizedGroups = optionGroups.filter((g) => g.choices.length > 0);
      const primaryImage = galleryImages[0] || formData.image_url.trim();
      const payload = {
        name: formData.name.trim(),
        category: formData.category,
        price: computedStartingPrice,
        stock_quantity: Number(formData.stock_quantity),
        weight_grams: Number(formData.weight_grams) || 300,
        image_url: primaryImage,
        description: formData.description.trim(),
        is_active: !saveAsDraft,
        customization_options: {
          option_groups: sanitizedGroups,
          processing_note: formData.processing_note.trim(),
          gallery_images: galleryImages,
          video_url: videoUrl.trim(),
        },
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
    if (!window.confirm(`Remove "${name}" from Nature's Wig Shop?`)) return;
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
        eyebrow: "NATURE'S WIG SHOP · 100% RAW VIRGIN HAIR",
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

  // Orders Status Updater
  const handleUpdateOrderStatus = async (
    orderId: string,
    nextStatus: string,
  ) => {
    try {
      const res = await axiosClient.patch<OrderRecord>(`/orders/${orderId}/`, {
        status: nextStatus,
      });
      setOrders((prev) => prev.map((o) => (o.id === orderId ? res.data : o)));
      showToast("Order status updated!");
    } catch (err) {
      showToast(extractApiError(err));
    }
  };

  // Shipping Zone CRUD Handlers
  const handleCreateShippingZone = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await axiosClient.post("/shipping-zones/", {
        name: newZone.name.trim(),
        rate_up_to_2kg: Number(newZone.rate_up_to_2kg),
        rate_above_2kg: Number(newZone.rate_above_2kg),
        is_active: true,
        order: shippingZones.length,
      });
      setNewZone({ name: "", rate_up_to_2kg: "", rate_above_2kg: "" });
      await loadAllCmsData();
      showToast("Shipping zone added!");
    } catch (err) {
      showToast(extractApiError(err));
    }
  };

  const handleSaveShippingZone = async (id: string) => {
    const draft = zoneEdits[id];
    if (!draft) return;
    try {
      await axiosClient.patch(`/shipping-zones/${id}/`, {
        name: draft.name.trim(),
        rate_up_to_2kg: Number(draft.rate_up_to_2kg),
        rate_above_2kg: Number(draft.rate_above_2kg),
      });
      await loadAllCmsData();
      showToast("Shipping rate updated!");
    } catch (err) {
      showToast(extractApiError(err));
    }
  };

  const handleDeleteShippingZone = async (id: string) => {
    if (!window.confirm("Remove this shipping zone?")) return;
    try {
      await axiosClient.delete(`/shipping-zones/${id}/`);
      setShippingZones((prev) => prev.filter((z) => z.id !== id));
      showToast("Shipping zone removed.");
    } catch (err) {
      showToast(extractApiError(err));
    }
  };

  // Payment Channel CRUD Handlers
  const handleCreatePaymentChannel = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await axiosClient.post("/payment-channels/", {
        name: newChannel.name.trim(),
        account_number_or_handle: newChannel.account_number_or_handle.trim(),
        instructions: newChannel.instructions.trim(),
        is_active: true,
        order: paymentChannels.length,
      });
      setNewChannel({
        name: "",
        account_number_or_handle: "",
        instructions: "",
      });
      await loadAllCmsData();
      showToast("Payment channel added!");
    } catch (err) {
      showToast(extractApiError(err));
    }
  };

  const handleSavePaymentChannel = async (id: string) => {
    const draft = channelEdits[id];
    if (!draft) return;
    try {
      await axiosClient.patch(`/payment-channels/${id}/`, {
        name: draft.name.trim(),
        account_number_or_handle: draft.account_number_or_handle.trim(),
        instructions: draft.instructions.trim(),
      });
      await loadAllCmsData();
      showToast("Payment account updated!");
    } catch (err) {
      showToast(extractApiError(err));
    }
  };

  const handleDeletePaymentChannel = async (id: string) => {
    if (!window.confirm("Remove this payment channel?")) return;
    try {
      await axiosClient.delete(`/payment-channels/${id}/`);
      setPaymentChannels((prev) => prev.filter((c) => c.id !== id));
      showToast("Payment channel removed.");
    } catch (err) {
      showToast(extractApiError(err));
    }
  };

  const breadcrumbLabel: Record<NavSection, string> = {
    home: "Store Overview",
    upload: editingProduct ? "Edit Product" : "Product",
    inventory: "Product Catalog",
    marketing: "Storefront & Marketing",
    orders: "Orders & Transfer Verification",
    settings: "Shipping & Payment Settings",
  };

  const SidebarContent = () => (
    <div className="flex h-full flex-col justify-between bg-[#F6F5F0] px-4 py-6">
      <div>
        {/* Brand Logo Header */}
        {/* <div className="mb-8 flex items-center gap-3 px-2">
          <div>
            <BrandLogo
              className="flex h-9 w-9 items-center justify-center rounded-xl text-white shadow-xs"
              variant="mark"
            />
          </div>
          <div>
            <p className="text-[10px] font-bold uppercase tracking-widest text-moss">
              Nature's CMS Studio
            </p>
          </div>
        </div> */}
        {/* Brand Logo Header */}
        <div className="mb-8 px-2">
          <BrandLogo variant="full" />
          <p className="mt-10 pl-10 text-[10px] font-bold uppercase tracking-widest text-moss">
            Nature's CMS Studio
          </p>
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
            <span
              className={`rounded-md px-1.5 py-0.5 text-[10px] font-extrabold ${
                pendingOrdersCount > 0
                  ? "bg-coral text-white"
                  : "bg-mint text-moss-dark"
              }`}
            >
              {orders.length}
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
          Shipping &amp; Payments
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
              <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h1 className="text-2xl font-extrabold tracking-tight text-ink">
                    {editingProduct
                      ? `Edit: ${editingProduct.name}`
                      : "Upload Product"}
                  </h1>
                  <p className="mt-1 text-caption text-ink/60">
                    Seamlessly upload, manage, and publish hair units to
                    Nature&apos;s Wig Shop.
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

                <form
                  onSubmit={(e) => handleSaveProduct(e, false)}
                  className="grid grid-cols-1 gap-6 lg:grid-cols-12"
                >
                  {/* LEFT COLUMN (7 cols) */}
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
                        placeholder="e.g. EZIUZO COARSE 250% Density Ultra Full (300g) SDD"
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
                            placeholder="e.g. Lace Front Wigs"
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

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                      <div>
                        <label className="block text-[12px] font-bold text-ink">
                          Base Pricing (₦)
                        </label>
                        <div className="mt-1.5 flex overflow-hidden rounded-xl border border-ink/15 bg-white focus-within:border-moss">
                          <input
                            type="number"
                            step="1"
                            min="1"
                            required
                            value={
                              optionGroups.some(
                                (g) =>
                                  g.replaces_base_price && g.choices.length > 0,
                              )
                                ? computedStartingPrice
                                : formData.price
                            }
                            onChange={(e) =>
                              setFormData((f) => ({
                                ...f,
                                price: e.target.value,
                              }))
                            }
                            placeholder="382000"
                            className="w-full px-3.5 py-2.5 text-[13px] font-bold text-ink focus:outline-none"
                          />
                          <span className="flex items-center border-l border-ink/10 bg-[#F6F5F0] px-2.5 text-[11px] font-bold text-ink/75">
                            NGN
                          </span>
                        </div>
                      </div>

                      <div>
                        <label className="block text-[12px] font-bold text-ink">
                          Weight (grams)
                        </label>
                        <div className="mt-1.5 flex overflow-hidden rounded-xl border border-ink/15 bg-white focus-within:border-moss">
                          <input
                            type="number"
                            min="50"
                            step="50"
                            required
                            value={formData.weight_grams}
                            onChange={(e) =>
                              setFormData((f) => ({
                                ...f,
                                weight_grams: e.target.value,
                              }))
                            }
                            className="w-full px-3.5 py-2.5 text-[13px] font-bold text-ink focus:outline-none"
                          />
                          <span className="flex items-center border-l border-ink/10 bg-[#F6F5F0] px-2.5 text-[11px] font-bold text-ink/60">
                            g
                          </span>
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
                          <span className="flex items-center border-l border-ink/10 bg-[#F6F5F0] px-2.5 text-[11px] font-bold text-ink/60">
                            Units
                          </span>
                        </div>
                      </div>
                    </div>

                    <div>
                      <label className="block text-[12px] font-bold text-ink">
                        Custom Production / Special Note (Optional)
                      </label>
                      <input
                        type="text"
                        value={formData.processing_note}
                        onChange={(e) =>
                          setFormData((f) => ({
                            ...f,
                            processing_note: e.target.value,
                          }))
                        }
                        placeholder="e.g. Custom Pre-Order: Takes 6 weeks before dispatch"
                        className="mt-1.5 w-full rounded-xl border border-ink/15 bg-white px-3.5 py-2 text-[12px] text-ink focus:border-moss focus:outline-none"
                      />
                    </div>
                  </div>

                  {/* RIGHT COLUMN (5 cols): Multi-Photo Zone, Social Video & Dynamic Customizer */}
                  <div className="space-y-4 rounded-2xl border border-ink/10 bg-white p-5 lg:col-span-5">
                    <div>
                      <div className="flex items-center justify-between">
                        <label className="block text-[12px] font-bold text-ink">
                          Product Photos ({galleryImages.length})
                        </label>
                        {galleryImages.length > 0 && (
                          <span className="text-[10px] font-bold text-moss">
                            First photo is cover
                          </span>
                        )}
                      </div>

                      <div
                        onDragOver={(e) => {
                          e.preventDefault();
                          setDragActive(true);
                        }}
                        onDragLeave={() => setDragActive(false)}
                        onDrop={handleDrop}
                        onClick={() => fileInputRef.current?.click()}
                        className={`mt-1.5 flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed px-4 py-6 text-center transition-colors ${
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
                        <p className="mt-2 text-[12px] font-bold text-ink">
                          Click to upload or drag &amp; drop multiple photos
                        </p>
                        <p className="mt-0.5 text-[11px] text-ink/50">
                          Max 10MB per image · PNG, JPG, or WEBP
                        </p>
                        <input
                          ref={fileInputRef}
                          type="file"
                          accept="image/*"
                          multiple
                          onChange={(e) => {
                            if (e.target.files?.length) {
                              uploadProductImages(e.target.files);
                              e.target.value = "";
                            }
                          }}
                          className="hidden"
                        />
                      </div>

                      {/* Add Extra Photo via URL */}
                      <div className="mt-2.5 flex items-center gap-1.5">
                        <input
                          type="url"
                          value={extraPhotoUrl}
                          onChange={(e) => setExtraPhotoUrl(e.target.value)}
                          placeholder="Or paste hosted image URL & click +..."
                          className="min-w-0 flex-1 rounded-xl border border-ink/15 px-3 py-2 text-[12px] text-ink placeholder:text-ink/45 focus:border-moss focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            const url = extraPhotoUrl.trim();
                            if (!url) return;
                            setGalleryImages((prev) => {
                              const next = Array.from(new Set([...prev, url]));
                              setFormData((f) => ({
                                ...f,
                                image_url: next[0] || "",
                              }));
                              return next;
                            });
                            setExtraPhotoUrl("");
                          }}
                          className="rounded-xl bg-mint px-3 py-2 text-[12px] font-extrabold text-moss-dark hover:bg-moss hover:text-white"
                        >
                          +
                        </button>
                      </div>

                      {/* Multi-Photo Thumbnail Strip */}
                      {galleryImages.length > 0 && (
                        <div className="mt-3 flex flex-wrap items-center gap-2">
                          {galleryImages.map((imgUrl, idx) => (
                            <div
                              key={`${imgUrl}-${idx}`}
                              className="relative h-16 w-16 overflow-hidden rounded-xl border border-ink/15 bg-cream"
                            >
                              <img
                                src={imgUrl}
                                alt={`Hair angle ${idx + 1}`}
                                className="h-full w-full object-cover"
                              />
                              {idx === 0 && (
                                <span className="absolute bottom-0 left-0 right-0 bg-moss/90 py-0.5 text-center text-[9px] font-extrabold uppercase text-white">
                                  Cover
                                </span>
                              )}
                              <button
                                type="button"
                                onClick={() =>
                                  setGalleryImages((prev) => {
                                    const next = prev.filter(
                                      (_, i) => i !== idx,
                                    );
                                    setFormData((f) => ({
                                      ...f,
                                      image_url: next[0] || "",
                                    }));
                                    return next;
                                  })
                                }
                                aria-label="Remove image"
                                className="absolute right-1 top-1 flex h-4 w-4 items-center justify-center rounded-full bg-white/90 text-ink shadow-xs hover:bg-coral hover:text-white"
                              >
                                <X className="h-2.5 w-2.5" />
                              </button>
                            </div>
                          ))}
                        </div>
                      )}

                      {/* Optional Social Video Link (Instagram, TikTok, or YouTube) */}
                      <div className="mt-3.5 border-t border-ink/10 pt-3">
                        <label className="block text-[11px] font-bold text-ink">
                          Social Video Link (Optional · Instagram, TikTok, or
                          YouTube)
                        </label>
                        <input
                          type="url"
                          value={videoUrl}
                          onChange={(e) => setVideoUrl(e.target.value)}
                          placeholder="https://www.instagram.com/reel/... or TikTok / YouTube URL"
                          className="mt-1 w-full rounded-xl border border-ink/15 px-3 py-2 text-[12px] text-ink placeholder:text-ink/45 focus:border-moss focus:outline-none"
                        />
                      </div>
                    </div>

                    {/* Dynamic Option Groups Builder (Staff-Defined) */}
                    <div className="border-t border-ink/10 pt-4">
                      <div className="flex items-center justify-between">
                        <span className="text-[13px] font-extrabold text-ink">
                          Hair Variants &amp; Price Options
                        </span>
                        <button
                          type="button"
                          onClick={() => setAddingGroup((v) => !v)}
                          className="inline-flex items-center gap-1 rounded-lg bg-mint px-2.5 py-1 text-[11px] font-extrabold text-moss-dark hover:bg-moss hover:text-white"
                        >
                          <Plus className="h-3 w-3" />
                          Add Option Group
                        </button>
                      </div>

                      {addingGroup && (
                        <div className="mt-3 space-y-2 rounded-xl border border-moss/30 bg-mint/25 p-3">
                          <input
                            type="text"
                            value={newGroupName}
                            onChange={(e) => setNewGroupName(e.target.value)}
                            placeholder="Group title (e.g. Length, Closure Size, Wigging)"
                            className="w-full rounded-lg border border-ink/15 bg-white px-2.5 py-1.5 text-[12px] font-semibold"
                          />
                          <label className="flex items-center gap-2 text-[11px] font-semibold text-ink/80">
                            <input
                              type="checkbox"
                              checked={newGroupReplacesBase}
                              onChange={(e) =>
                                setNewGroupReplacesBase(e.target.checked)
                              }
                            />
                            Sets base price (unchecked = adds +₦ on top)
                          </label>
                          <div className="flex justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => setAddingGroup(false)}
                              className="rounded-lg px-2.5 py-1 text-[11px] font-bold text-ink/60"
                            >
                              Cancel
                            </button>
                            <button
                              type="button"
                              onClick={handleAddOptionGroup}
                              className="rounded-lg bg-moss px-3 py-1 text-[11px] font-bold text-white"
                            >
                              Create Group
                            </button>
                          </div>
                        </div>
                      )}

                      {optionGroups.length === 0 && !addingGroup && (
                        <p className="mt-2.5 rounded-xl bg-[#F6F5F0]/80 p-3 text-[11px] text-ink/60">
                          No option groups yet. Click{" "}
                          <strong>+ Add Option Group</strong> to let customers
                          customize Length, Closure Size, or Wigging styles with
                          dynamic pricing.
                        </p>
                      )}

                      <div className="mt-3 space-y-3">
                        {optionGroups.map((group, gIdx) => {
                          const draft = choiceDrafts[gIdx] || {
                            label: "",
                            price: "",
                          };
                          return (
                            <div
                              key={`${group.name}-${gIdx}`}
                              className="rounded-xl bg-[#F6F5F0]/80 p-3"
                            >
                              <div className="flex items-center justify-between">
                                <div>
                                  <p className="text-[11px] font-extrabold text-ink">
                                    {group.name}
                                  </p>
                                  <span className="text-[10px] font-semibold text-moss">
                                    {group.replaces_base_price
                                      ? "Base price by choice"
                                      : "Add-on price (+₦)"}
                                  </span>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => handleRemoveOptionGroup(gIdx)}
                                  className="text-ink/45 hover:text-coral"
                                  aria-label={`Remove ${group.name}`}
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              </div>

                              <div className="mt-2 flex flex-wrap items-center gap-1.5">
                                {group.choices.map((choice, cIdx) => (
                                  <span
                                    key={`${choice.label}-${cIdx}`}
                                    className="inline-flex items-center gap-1.5 rounded-lg border border-ink/10 bg-white px-2.5 py-1 text-[11px] font-bold text-ink shadow-2xs"
                                  >
                                    {choice.label} (
                                    {group.replaces_base_price
                                      ? `₦${Number(choice.price).toLocaleString()}`
                                      : `+₦${Number(choice.price).toLocaleString()}`}
                                    )
                                    <button
                                      type="button"
                                      onClick={() =>
                                        handleRemoveChoiceFromGroup(gIdx, cIdx)
                                      }
                                      className="text-ink/45 hover:text-coral"
                                    >
                                      <X className="h-3 w-3" />
                                    </button>
                                  </span>
                                ))}
                              </div>

                              <div className="mt-2 flex items-center gap-1.5">
                                <input
                                  type="text"
                                  value={draft.label}
                                  onChange={(e) =>
                                    setChoiceDrafts((prev) => ({
                                      ...prev,
                                      [gIdx]: {
                                        ...draft,
                                        label: e.target.value,
                                      },
                                    }))
                                  }
                                  placeholder='Option (e.g. 16" or 6x6)'
                                  className="min-w-0 flex-1 rounded-lg border border-ink/15 bg-white px-2 py-1 text-[11px] font-semibold"
                                />
                                <input
                                  type="number"
                                  min="0"
                                  value={draft.price}
                                  onChange={(e) =>
                                    setChoiceDrafts((prev) => ({
                                      ...prev,
                                      [gIdx]: {
                                        ...draft,
                                        price: e.target.value,
                                      },
                                    }))
                                  }
                                  placeholder="Price (₦)"
                                  className="w-24 rounded-lg border border-ink/15 bg-white px-2 py-1 text-[11px] font-semibold"
                                />
                                <button
                                  type="button"
                                  onClick={() => handleAddChoiceToGroup(gIdx)}
                                  className="rounded-lg bg-moss px-2.5 py-1 text-[11px] font-bold text-white hover:bg-moss-dark"
                                >
                                  +
                                </button>
                              </div>
                            </div>
                          );
                        })}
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
                          <th className="px-5 py-3.5">From Price</th>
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
                                    {product.customization_options
                                      ?.option_groups?.length
                                      ? `${product.customization_options.option_groups.length} custom option group(s) · ${product.weight_grams ?? 300}g`
                                      : product.description}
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
                              ₦{Number(product.price).toLocaleString("en-NG")}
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
                    Quick snapshot of Nature&apos;s Wig Shop inventory, orders,
                    and campaigns.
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
                    Pending Transfer Checks
                  </p>
                  <p className="mt-2 text-3xl font-extrabold text-coral">
                    {pendingOrdersCount}
                  </p>
                  <p className="mt-1 text-[12px] text-ink/60">
                    {orders.length} total customer order(s)
                  </p>
                </div>

                <div className="rounded-2xl border border-ink/10 bg-[#F6F5F0]/60 p-5">
                  <p className="text-[11px] font-extrabold uppercase tracking-wider text-ink/50">
                    Low Stock Alerts
                  </p>
                  <p className="mt-2 text-3xl font-extrabold text-moss">
                    {lowStockProducts.length}
                  </p>
                  <p className="mt-1 text-[12px] text-ink/60">
                    Units with ≤ 3 left in stock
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
                      placeholder="e.g. Worldwide DHL Express Shipping from Onitsha & Lagos"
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
                        placeholder="Tab label (e.g. Wig Ada)"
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
                            if (f) uploadHeroImage(f);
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

          {/* WORKSPACE VIEW 5: LIVE ORDERS & TRANSFER VERIFICATION */}
          {activeNav === "orders" && (
            <div className="flex-1 p-6 sm:p-8">
              <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h1 className="text-2xl font-extrabold tracking-tight text-ink">
                    Orders &amp; Transfer Verification
                  </h1>
                  <p className="mt-1 text-caption text-ink/60">
                    Verify incoming bank transfers and remittances, then update
                    dispatch progress.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={loadAllCmsData}
                  className="rounded-xl border border-ink/15 px-4 py-2 text-caption font-bold text-ink hover:bg-cream"
                >
                  Refresh Orders
                </button>
              </div>

              {orders.length === 0 ? (
                <div className="rounded-2xl border border-ink/10 bg-[#F6F5F0]/50 p-12 text-center">
                  <p className="font-bold text-ink">No customer orders yet.</p>
                  <p className="mt-1 text-caption text-ink/60">
                    Orders placed from the shopping bag will appear here
                    immediately.
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto rounded-2xl border border-ink/10 bg-white">
                  <table className="w-full text-left text-caption">
                    <thead className="border-b border-ink/10 bg-[#F6F5F0] text-[11px] font-extrabold uppercase tracking-wider text-ink/60">
                      <tr>
                        <th className="px-4 py-3">Order</th>
                        <th className="px-4 py-3">
                          Customer &amp; Destination
                        </th>
                        <th className="px-4 py-3">Hair Units</th>
                        <th className="px-4 py-3">Payment &amp; Ref</th>
                        <th className="px-4 py-3">Total (₦)</th>
                        <th className="px-4 py-3">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-ink/10">
                      {orders.map((ord) => (
                        <tr key={ord.id} className="hover:bg-[#F6F5F0]/40">
                          <td className="px-4 py-3.5 font-extrabold text-moss">
                            {ord.order_number}
                            <span className="block text-[10px] font-semibold text-ink/50">
                              {(ord.total_weight_grams / 1000).toFixed(2)} kg
                            </span>
                          </td>
                          <td className="px-4 py-3.5">
                            <p className="font-bold text-ink">
                              {ord.customer_name}
                            </p>
                            <p className="text-[11px] text-ink/60">
                              {ord.customer_phone} · {ord.customer_email}
                            </p>
                            <p className="mt-0.5 text-[11px] font-semibold text-ink/75">
                              {ord.shipping_country} ({ord.shipping_zone_label})
                            </p>
                            <p className="text-[10px] text-ink/50">
                              {ord.shipping_address}
                            </p>
                          </td>
                          <td className="px-4 py-3.5">
                            {ord.items?.map((it) => (
                              <div key={it.id} className="mb-1 text-[11px]">
                                <span className="font-bold">
                                  {it.quantity}x {it.product_name}
                                </span>
                                {it.selected_options && (
                                  <span className="block text-moss">
                                    {it.selected_options}
                                  </span>
                                )}
                              </div>
                            ))}
                          </td>
                          <td className="px-4 py-3.5">
                            <span className="rounded-pill bg-mint px-2.5 py-0.5 text-[10px] font-extrabold text-moss-dark">
                              {ord.payment_method_label}
                            </span>
                            <p className="mt-1 font-mono text-[11px] font-bold text-ink">
                              {ord.payment_reference || "—"}
                            </p>
                          </td>
                          <td className="px-4 py-3.5 font-extrabold text-ink">
                            ₦{Number(ord.total_ngn).toLocaleString("en-NG")}
                            <span className="block text-[10px] font-normal text-ink/55">
                              Ship: ₦
                              {Number(ord.shipping_fee_ngn).toLocaleString(
                                "en-NG",
                              )}
                            </span>
                          </td>
                          <td className="px-4 py-3.5">
                            <select
                              value={ord.status}
                              onChange={(e) =>
                                handleUpdateOrderStatus(ord.id, e.target.value)
                              }
                              className="rounded-lg border border-ink/15 bg-white px-2.5 py-1.5 text-[11px] font-bold text-ink"
                            >
                              <option value="PENDING_VERIFICATION">
                                Pending Verification
                              </option>
                              <option value="CONFIRMED">
                                Payment Confirmed
                              </option>
                              <option value="PROCESSING">
                                In Production / Wigging
                              </option>
                              <option value="DISPATCHED">
                                Dispatched via DHL
                              </option>
                              <option value="DELIVERED">Delivered</option>
                              <option value="CANCELLED">Cancelled</option>
                            </select>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* WORKSPACE VIEW 6: OWNER-EDITABLE SHIPPING ZONES & PAYMENT CHANNELS */}
          {activeNav === "settings" && (
            <div className="flex-1 p-6 sm:p-8">
              <div className="mb-6">
                <h1 className="text-2xl font-extrabold tracking-tight text-ink">
                  Shipping Zones &amp; Payment Channels
                </h1>
                <p className="mt-1 text-caption text-ink/60">
                  Update your international DHL weight rates and bank /
                  remittance payout accounts live.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
                {/* CARD 1: SHIPPING ZONES CRUD */}
                <div className="rounded-2xl border border-ink/10 bg-[#F6F5F0]/50 p-5">
                  <div className="flex items-center gap-2">
                    <Globe className="h-4 w-4 text-moss" />
                    <h2 className="text-[15px] font-extrabold text-ink">
                      International &amp; Local Shipping Zones (₦)
                    </h2>
                  </div>

                  {/* Add New Shipping Zone Form */}
                  <form
                    onSubmit={handleCreateShippingZone}
                    className="mt-4 space-y-2.5 rounded-xl border border-ink/10 bg-white p-3.5"
                  >
                    <input
                      type="text"
                      required
                      value={newZone.name}
                      onChange={(e) =>
                        setNewZone((z) => ({ ...z, name: e.target.value }))
                      }
                      placeholder="Zone name (e.g. UK & Ireland)"
                      className="w-full rounded-lg border border-ink/15 px-3 py-2 text-caption font-semibold"
                    />
                    <div className="grid grid-cols-2 gap-2.5">
                      <input
                        type="number"
                        required
                        min="0"
                        value={newZone.rate_up_to_2kg}
                        onChange={(e) =>
                          setNewZone((z) => ({
                            ...z,
                            rate_up_to_2kg: e.target.value,
                          }))
                        }
                        placeholder="0.5kg–2kg Rate (₦)"
                        className="rounded-lg border border-ink/15 px-3 py-2 text-caption font-semibold"
                      />
                      <input
                        type="number"
                        required
                        min="0"
                        value={newZone.rate_above_2kg}
                        onChange={(e) =>
                          setNewZone((z) => ({
                            ...z,
                            rate_above_2kg: e.target.value,
                          }))
                        }
                        placeholder="2.5kg+ Rate (₦)"
                        className="rounded-lg border border-ink/15 px-3 py-2 text-caption font-semibold"
                      />
                    </div>
                    <button
                      type="submit"
                      className="w-full rounded-lg bg-moss py-2 text-caption font-bold text-white hover:bg-moss-dark"
                    >
                      + Add Shipping Zone
                    </button>
                  </form>

                  {/* Editable Shipping Zones List */}
                  <div className="mt-4 space-y-2.5">
                    {shippingZones.map((zone) => {
                      const draft = zoneEdits[zone.id] || {
                        name: zone.name,
                        rate_up_to_2kg: String(zone.rate_up_to_2kg),
                        rate_above_2kg: String(zone.rate_above_2kg),
                      };
                      return (
                        <div
                          key={zone.id}
                          className="rounded-xl border border-ink/10 bg-white p-3 text-caption"
                        >
                          <input
                            type="text"
                            value={draft.name}
                            onChange={(e) =>
                              setZoneEdits((prev) => ({
                                ...prev,
                                [zone.id]: { ...draft, name: e.target.value },
                              }))
                            }
                            className="w-full rounded-lg border border-ink/10 bg-[#F6F5F0]/50 px-2.5 py-1.5 font-bold text-ink"
                          />
                          <div className="mt-2 flex flex-wrap items-center gap-2">
                            <div className="flex-1">
                              <span className="block text-[10px] font-bold text-ink/50">
                                0.5–2kg (₦)
                              </span>
                              <input
                                type="number"
                                value={draft.rate_up_to_2kg}
                                onChange={(e) =>
                                  setZoneEdits((prev) => ({
                                    ...prev,
                                    [zone.id]: {
                                      ...draft,
                                      rate_up_to_2kg: e.target.value,
                                    },
                                  }))
                                }
                                className="mt-0.5 w-full rounded-lg border border-ink/15 px-2.5 py-1 font-bold"
                              />
                            </div>
                            <div className="flex-1">
                              <span className="block text-[10px] font-bold text-ink/50">
                                2.5kg+ (₦)
                              </span>
                              <input
                                type="number"
                                value={draft.rate_above_2kg}
                                onChange={(e) =>
                                  setZoneEdits((prev) => ({
                                    ...prev,
                                    [zone.id]: {
                                      ...draft,
                                      rate_above_2kg: e.target.value,
                                    },
                                  }))
                                }
                                className="mt-0.5 w-full rounded-lg border border-ink/15 px-2.5 py-1 font-bold"
                              />
                            </div>
                            <div className="flex items-end gap-1.5 pt-3.5">
                              <button
                                type="button"
                                onClick={() => handleSaveShippingZone(zone.id)}
                                className="inline-flex items-center gap-1 rounded-lg bg-mint px-2.5 py-1.5 text-[11px] font-bold text-moss-dark hover:bg-moss hover:text-white"
                              >
                                <Save className="h-3.5 w-3.5" />
                                Save
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  handleDeleteShippingZone(zone.id)
                                }
                                className="rounded-lg p-1.5 text-ink/45 hover:bg-coral/15 hover:text-coral"
                                aria-label="Delete zone"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* CARD 2: PAYMENT & REMITTANCE CHANNELS CRUD */}
                <div className="rounded-2xl border border-ink/10 bg-[#F6F5F0]/50 p-5">
                  <div className="flex items-center gap-2">
                    <CreditCard className="h-4 w-4 text-moss" />
                    <h2 className="text-[15px] font-extrabold text-ink">
                      Payment &amp; Remittance Accounts
                    </h2>
                  </div>

                  {/* Add New Payment Channel Form */}
                  <form
                    onSubmit={handleCreatePaymentChannel}
                    className="mt-4 space-y-2.5 rounded-xl border border-ink/10 bg-white p-3.5"
                  >
                    <div className="grid grid-cols-2 gap-2.5">
                      <input
                        type="text"
                        required
                        value={newChannel.name}
                        onChange={(e) =>
                          setNewChannel((c) => ({ ...c, name: e.target.value }))
                        }
                        placeholder="Channel (e.g. Moniepoint)"
                        className="rounded-lg border border-ink/15 px-3 py-2 text-caption font-semibold"
                      />
                      <input
                        type="text"
                        value={newChannel.account_number_or_handle}
                        onChange={(e) =>
                          setNewChannel((c) => ({
                            ...c,
                            account_number_or_handle: e.target.value,
                          }))
                        }
                        placeholder="Account / Copyable ID"
                        className="rounded-lg border border-ink/15 px-3 py-2 text-caption font-semibold"
                      />
                    </div>
                    <textarea
                      rows={2}
                      required
                      value={newChannel.instructions}
                      onChange={(e) =>
                        setNewChannel((c) => ({
                          ...c,
                          instructions: e.target.value,
                        }))
                      }
                      placeholder="Full bank name, account name, SWIFT code, or remittance receiver instructions..."
                      className="w-full rounded-lg border border-ink/15 px-3 py-2 text-caption"
                    />
                    <button
                      type="submit"
                      className="w-full rounded-lg bg-coral py-2 text-caption font-extrabold text-white"
                    >
                      + Add Payment Account
                    </button>
                  </form>

                  {/* Editable Payment Channels List */}
                  <div className="mt-4 space-y-2.5">
                    {paymentChannels.map((channel) => {
                      const draft = channelEdits[channel.id] || {
                        name: channel.name,
                        account_number_or_handle:
                          channel.account_number_or_handle,
                        instructions: channel.instructions,
                      };
                      return (
                        <div
                          key={channel.id}
                          className="rounded-xl border border-ink/10 bg-white p-3 text-caption"
                        >
                          <div className="grid grid-cols-2 gap-2">
                            <input
                              type="text"
                              value={draft.name}
                              onChange={(e) =>
                                setChannelEdits((prev) => ({
                                  ...prev,
                                  [channel.id]: {
                                    ...draft,
                                    name: e.target.value,
                                  },
                                }))
                              }
                              className="rounded-lg border border-ink/10 bg-[#F6F5F0]/50 px-2.5 py-1 font-bold text-ink"
                            />
                            <input
                              type="text"
                              value={draft.account_number_or_handle}
                              onChange={(e) =>
                                setChannelEdits((prev) => ({
                                  ...prev,
                                  [channel.id]: {
                                    ...draft,
                                    account_number_or_handle: e.target.value,
                                  },
                                }))
                              }
                              placeholder="Account / Handle"
                              className="rounded-lg border border-ink/10 bg-[#F6F5F0]/50 px-2.5 py-1 font-mono font-bold text-moss"
                            />
                          </div>
                          <textarea
                            rows={2}
                            value={draft.instructions}
                            onChange={(e) =>
                              setChannelEdits((prev) => ({
                                ...prev,
                                [channel.id]: {
                                  ...draft,
                                  instructions: e.target.value,
                                },
                              }))
                            }
                            className="mt-2 w-full rounded-lg border border-ink/15 px-2.5 py-1.5 text-[12px]"
                          />
                          <div className="mt-2 flex justify-end gap-1.5">
                            <button
                              type="button"
                              onClick={() =>
                                handleSavePaymentChannel(channel.id)
                              }
                              className="inline-flex items-center gap-1 rounded-lg bg-mint px-2.5 py-1 text-[11px] font-bold text-moss-dark hover:bg-moss hover:text-white"
                            >
                              <Save className="h-3.5 w-3.5" />
                              Save Account
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                handleDeletePaymentChannel(channel.id)
                              }
                              className="rounded-lg p-1 text-ink/45 hover:bg-coral/15 hover:text-coral"
                              aria-label="Delete payment channel"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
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
