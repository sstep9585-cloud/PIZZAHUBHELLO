import React, { createContext, useContext, useState, useEffect } from 'react';
import { CartItem, CartItemOption, ProductItem, PromoCode } from '../types';
import { PROMO_CODES, PRODUCTS } from '../data/mockData';
import { useAuth } from './AuthContext';

interface CartContextType {
  cartItems: CartItem[];
  addItem: (product: ProductItem, quantity?: number, options?: CartItemOption) => void;
  updateQuantity: (cartItemId: string, delta: number) => void;
  setQuantity: (cartItemId: string, quantity: number) => void;
  removeItem: (cartItemId: string) => void;
  updateItemOptions: (cartItemId: string, newOptions: CartItemOption) => void;
  clearCart: () => void;
  appliedPromo: PromoCode | null;
  applyPromoCode: (codeStr: string) => { success: boolean; message: string };
  removePromoCode: () => void;
  useBonus: boolean;
  setUseBonus: (use: boolean) => void;
  bonusDiscount: number;
  itemsCount: number;
  subtotal: number;
  promoDiscount: number;
  deliveryFee: number;
  freeDeliveryThreshold: number;
  amountUntilFreeDelivery: number;
  totalPrice: number;
  toastMessage: string | null;
  setToastMessage: (msg: string | null) => void;
  lastRemovedItem: { item: CartItem; index: number } | null;
  restoreLastRemoved: () => void;
  isCartOpen: boolean;
  setIsCartOpen: (open: boolean) => void;
  isCheckoutOpen: boolean;
  setIsCheckoutOpen: (open: boolean) => void;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

const CART_STORAGE_KEY = 'pizzahub_cart_v1';
const FREE_DELIVERY_THRESHOLD = 999;
const STANDARD_DELIVERY_FEE = 199;

export function calculateCartItemUnitPrice(product: ProductItem, options?: CartItemOption): number {
  let basePrice = product.price;

  if (product.category === 'pizzas' && options?.size) {
    if (options.size === 30) {
      basePrice = Math.round(product.price * 1.35 / 10) * 10 - 5; // e.g. 495 -> 665
    } else if (options.size === 35) {
      basePrice = Math.round(product.price * 1.7 / 10) * 10 - 5; // e.g. 495 -> 835
    }
  }

  // Crust addition
  if (options?.crust === 'cheese_stuffed') {
    basePrice += 169;
  }

  // Extra toppings addition
  if (options?.addedToppings && options.addedToppings.length > 0) {
    const toppingsTotal = options.addedToppings.reduce((acc, curr) => acc + curr.price, 0);
    basePrice += toppingsTotal;
  }

  return basePrice;
}

function generateCartItemId(productId: string, options?: CartItemOption): string {
  if (!options) return productId;
  const sizeKey = options.size || 'default';
  const crustKey = options.crust || 'default';
  const addedKey = options.addedToppings ? options.addedToppings.map((t) => t.id).sort().join('-') : '';
  const removedKey = options.removedIngredients ? options.removedIngredients.sort().join('-') : '';
  return `${productId}_${sizeKey}_${crustKey}_add[${addedKey}]_rem[${removedKey}]`;
}

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();

  // Initial cart with a nice prefilled sample
  const [cartItems, setCartItems] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem(CART_STORAGE_KEY);
      if (saved) {
        return JSON.parse(saved);
      }
      // Demo initial item
      const initialProduct = PRODUCTS[0]; // Pepperoni
      return [
        {
          cartItemId: 'pizza-1_30_traditional_add[]_rem[]',
          product: initialProduct,
          quantity: 1,
          options: {
            size: 30,
            crust: 'traditional',
            removedIngredients: [],
            addedToppings: [],
          },
          unitPrice: calculateCartItemUnitPrice(initialProduct, { size: 30, crust: 'traditional' }),
        }
      ];
    } catch {
      return [];
    }
  });

  const [appliedPromo, setAppliedPromo] = useState<PromoCode | null>(null);
  const [useBonus, setUseBonus] = useState<boolean>(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [lastRemovedItem, setLastRemovedItem] = useState<{ item: CartItem; index: number } | null>(null);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);

  useEffect(() => {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cartItems));
  }, [cartItems]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
  };

  const addItem = (product: ProductItem, quantity: number = 1, options?: CartItemOption) => {
    const id = generateCartItemId(product.id, options);
    const unitPrice = calculateCartItemUnitPrice(product, options);

    setCartItems((prev) => {
      const existingIndex = prev.findIndex((item) => item.cartItemId === id);
      if (existingIndex > -1) {
        const updated = [...prev];
        updated[existingIndex] = {
          ...updated[existingIndex],
          quantity: updated[existingIndex].quantity + quantity,
        };
        return updated;
      } else {
        const newItem: CartItem = {
          cartItemId: id,
          product,
          quantity,
          options,
          unitPrice,
        };
        return [...prev, newItem];
      }
    });

    showToast(`«${product.name}» добавлено в корзину!`);
  };

  const updateQuantity = (cartItemId: string, delta: number) => {
    setCartItems((prev) => {
      return prev
        .map((item) => {
          if (item.cartItemId === cartItemId) {
            const newQty = item.quantity + delta;
            return newQty > 0 ? { ...item, quantity: newQty } : null;
          }
          return item;
        })
        .filter(Boolean) as CartItem[];
    });
  };

  const setQuantity = (cartItemId: string, quantity: number) => {
    if (quantity <= 0) {
      removeItem(cartItemId);
      return;
    }
    setCartItems((prev) =>
      prev.map((item) =>
        item.cartItemId === cartItemId ? { ...item, quantity } : item
      )
    );
  };

  const removeItem = (cartItemId: string) => {
    setCartItems((prev) => {
      const index = prev.findIndex((item) => item.cartItemId === cartItemId);
      if (index > -1) {
        setLastRemovedItem({ item: prev[index], index });
        showToast(`«${prev[index].product.name}» удалено из корзины`);
        return prev.filter((item) => item.cartItemId !== cartItemId);
      }
      return prev;
    });
  };

  const restoreLastRemoved = () => {
    if (!lastRemovedItem) return;
    setCartItems((prev) => {
      const copy = [...prev];
      copy.splice(lastRemovedItem.index, 0, lastRemovedItem.item);
      return copy;
    });
    setLastRemovedItem(null);
    showToast(`Товар возвращен в корзину!`);
  };

  const updateItemOptions = (cartItemId: string, newOptions: CartItemOption) => {
    setCartItems((prev) => {
      return prev.map((item) => {
        if (item.cartItemId === cartItemId) {
          const newUnitPrice = calculateCartItemUnitPrice(item.product, newOptions);
          const newId = generateCartItemId(item.product.id, newOptions);
          return {
            ...item,
            cartItemId: newId,
            options: newOptions,
            unitPrice: newUnitPrice,
          };
        }
        return item;
      });
    });
    showToast('Параметры пиццы обновлены');
  };

  const clearCart = () => {
    setCartItems([]);
    setAppliedPromo(null);
    setUseBonus(false);
  };

  const subtotal = cartItems.reduce(
    (sum, item) => sum + item.unitPrice * item.quantity,
    0
  );

  const itemsCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  // Promo code verification
  const applyPromoCode = (codeStr: string): { success: boolean; message: string } => {
    const cleanCode = codeStr.trim().toUpperCase();
    const found = PROMO_CODES.find((p) => p.code.toUpperCase() === cleanCode);

    if (!found) {
      return { success: false, message: 'Промокод не найден или устарел' };
    }

    if (subtotal < found.minOrderAmount) {
      return {
        success: false,
        message: `Промокод действует для заказов от ${found.minOrderAmount} ₽. Добавьте товаров на ${found.minOrderAmount - subtotal} ₽`,
      };
    }

    setAppliedPromo(found);
    return {
      success: true,
      message: `Промокод «${found.code}» успешно применен! ${found.description}`,
    };
  };

  const removePromoCode = () => {
    setAppliedPromo(null);
  };

  // Promo discount calculation
  let promoDiscount = 0;
  if (appliedPromo) {
    if (appliedPromo.discountPercent) {
      promoDiscount = Math.round((subtotal * appliedPromo.discountPercent) / 100);
    } else if (appliedPromo.discountAmount) {
      promoDiscount = Math.min(appliedPromo.discountAmount, subtotal);
    }
  }

  // Bonus points discount (cannot exceed available balance and max 30% of order after promo)
  const maxBonusAllowed = Math.min(
    user?.bonusPoints || 0,
    Math.floor((subtotal - promoDiscount) * 0.5)
  );

  const bonusDiscount = useBonus ? Math.max(0, maxBonusAllowed) : 0;

  // Delivery fee logic
  const deliveryFee =
    subtotal === 0 || subtotal >= FREE_DELIVERY_THRESHOLD
      ? 0
      : STANDARD_DELIVERY_FEE;

  const amountUntilFreeDelivery = Math.max(0, FREE_DELIVERY_THRESHOLD - subtotal);

  const totalPrice = Math.max(
    0,
    subtotal - promoDiscount - bonusDiscount + deliveryFee
  );

  return (
    <CartContext.Provider
      value={{
        cartItems,
        addItem,
        updateQuantity,
        setQuantity,
        removeItem,
        updateItemOptions,
        clearCart,
        appliedPromo,
        applyPromoCode,
        removePromoCode,
        useBonus,
        setUseBonus,
        bonusDiscount,
        itemsCount,
        subtotal,
        promoDiscount,
        deliveryFee,
        freeDeliveryThreshold: FREE_DELIVERY_THRESHOLD,
        amountUntilFreeDelivery,
        totalPrice,
        toastMessage,
        setToastMessage,
        lastRemovedItem,
        restoreLastRemoved,
        isCartOpen,
        setIsCartOpen,
        isCheckoutOpen,
        setIsCheckoutOpen,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};
