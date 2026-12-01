import React, { useState } from 'react';
import { X, Trash2, Plus, Minus, ShoppingBag, CheckCircle2, Sparkles } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '../../store';
import {
  clearCart,
  removeFromCart,
  setCartOpen,
  updateQuantity,
} from '../../store/slices/cartSlice';

const FREE_SHIPPING_THRESHOLD = 250;

const CartDrawer: React.FC = () => {
  const dispatch = useAppDispatch();
  const { items, isOpen } = useAppSelector((state) => state.cart);
  const [checkedOut, setCheckedOut] = useState(false);

  if (!isOpen) return null;

  const subtotal = items.reduce(
    (sum, item) => sum + Number(item.product.price) * item.quantity,
    0
  );
  const remainingForFreeShipping = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);
  const progressPercent = Math.min(100, (subtotal / FREE_SHIPPING_THRESHOLD) * 100);

  const handleCheckout = () => {
    setCheckedOut(true);
    setTimeout(() => {
      dispatch(clearCart());
      setCheckedOut(false);
      dispatch(setCartOpen(false));
    }, 2200);
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-ink/55 backdrop-blur-xs"
        onClick={() => dispatch(setCartOpen(false))}
      />

      {/* Drawer Panel */}
      <aside className="relative z-10 flex h-full w-full max-w-md flex-col bg-white shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-ink/10 px-6 py-4">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="h-5 w-5 text-moss" />
            <h2 className="text-title">Your Hair Bag ({items.length})</h2>
          </div>
          <button
            type="button"
            onClick={() => dispatch(setCartOpen(false))}
            aria-label="Close bag"
            className="rounded-xl bg-cream p-2 text-ink hover:bg-mint"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Free Shipping Progress Bar */}
        <div className="border-b border-ink/10 bg-cream px-6 py-3">
          <p className="text-caption font-semibold text-ink">
            {remainingForFreeShipping === 0 ? (
              <span className="inline-flex items-center gap-1.5 text-moss-dark">
                <Sparkles className="h-4 w-4 text-moss" />
                You&apos;ve unlocked FREE Express Worldwide Shipping!
              </span>
            ) : (
              <>
                Add{' '}
                <span className="font-bold text-moss">
                  ${remainingForFreeShipping.toFixed(2)}
                </span>{' '}
                more for <strong className="font-bold">FREE Express Shipping</strong>
              </>
            )}
          </p>
          <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-ink/10">
            <div
              className="h-full rounded-full bg-moss transition-all duration-300"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>

        {/* Items List */}
        <div className="flex-1 overflow-y-auto px-6 py-4">
          {checkedOut ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-mint text-moss">
                <CheckCircle2 className="h-8 w-8" />
              </div>
              <h3 className="text-title mt-4">Order Reserved!</h3>
              <p className="mt-1.5 text-caption text-ink/70">
                Thank you for shopping Luxe Moss Hair — Nature&apos;s Wig Shop.
              </p>
            </div>
          ) : items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <ShoppingBag className="h-12 w-12 text-ink/25" />
              <h3 className="text-title mt-3">Your bag is empty</h3>
              <p className="mt-1 text-caption text-ink/60">
                Explore raw bundles, HD lace wigs, and frontals to start your crown.
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-ink/10">
              {items.map(({ product, quantity }) => (
                <li key={product.id} className="flex gap-4 py-4">
                  <img
                    src={
                      product.image_url ||
                      'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=300&q=80'
                    }
                    alt={product.name}
                    className="h-20 w-16 shrink-0 rounded-xl bg-cream object-cover"
                  />
                  <div className="flex flex-1 flex-col justify-between">
                    <div className="flex items-start justify-between gap-2">
                      <h4 className="line-clamp-2 text-caption font-bold text-ink">
                        {product.name}
                      </h4>
                      <button
                        type="button"
                        onClick={() => dispatch(removeFromCart(product.id))}
                        aria-label="Remove item"
                        className="text-ink/40 hover:text-coral"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>

                    <div className="mt-2 flex items-center justify-between">
                      <div className="inline-flex items-center rounded-lg border border-ink/15 bg-cream">
                        <button
                          type="button"
                          onClick={() =>
                            dispatch(
                              updateQuantity({
                                productId: product.id,
                                quantity: quantity - 1,
                              })
                            )
                          }
                          className="p-1.5 text-ink hover:text-moss"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="px-2.5 text-caption font-bold">
                          {quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            dispatch(
                              updateQuantity({
                                productId: product.id,
                                quantity: quantity + 1,
                              })
                            )
                          }
                          className="p-1.5 text-ink hover:text-moss"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>

                      <span className="text-[15px] font-extrabold text-ink">
                        ${(Number(product.price) * quantity).toFixed(2)}
                      </span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Footer Checkout */}
        {items.length > 0 && !checkedOut && (
          <div className="border-t border-ink/10 bg-cream px-6 py-5">
            <div className="flex items-center justify-between text-[15px]">
              <span className="font-semibold text-ink/75">Subtotal</span>
              <span className="text-xl font-extrabold text-ink">
                ${subtotal.toFixed(2)}
              </span>
            </div>
            <p className="mt-1 text-[12px] text-ink/60">
              100% single-donor quality guarantee · Ships within 24 hours
            </p>
            <button
              type="button"
              onClick={handleCheckout}
              className="btn-primary mt-4 w-full py-3.5 text-[15px] font-bold"
            >
              Proceed to Checkout · ${subtotal.toFixed(2)}
            </button>
          </div>
        )}
      </aside>
    </div>
  );
};

export default CartDrawer;