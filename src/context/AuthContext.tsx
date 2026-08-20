import React, { createContext, useContext, useState, useEffect } from 'react';
import { UserProfile, Address, Order, OrderStatus } from '../types';
import { INITIAL_USER, INITIAL_ORDERS } from '../data/mockData';

interface AuthContextType {
  user: UserProfile | null;
  isAuthenticated: boolean;
  login: (emailOrPhone: string, pass?: string) => Promise<boolean>;
  register: (name: string, phone: string, email: string, pass?: string) => Promise<boolean>;
  loginAsDemo: () => void;
  logout: () => void;
  updateProfile: (data: Partial<UserProfile>) => void;
  addAddress: (addr: Omit<Address, 'id'>) => void;
  updateAddress: (id: string, addr: Partial<Address>) => void;
  deleteAddress: (id: string) => void;
  setDefaultAddress: (id: string) => void;
  toggleFavorite: (productId: string) => void;
  isFavorite: (productId: string) => boolean;
  orders: Order[];
  addOrder: (order: Order) => void;
  activeOrder: Order | null;
  setActiveOrder: (order: Order | null) => void;
  updateOrderStatus: (orderId: string, status: OrderStatus) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const USER_STORAGE_KEY = 'pizzahub_user_v1';
const ORDERS_STORAGE_KEY = 'pizzahub_orders_v1';

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile | null>(() => {
    try {
      const saved = localStorage.getItem(USER_STORAGE_KEY);
      if (saved) return JSON.parse(saved);
      return INITIAL_USER; // Default logged in for a friendly demo experience
    } catch {
      return INITIAL_USER;
    }
  });

  const [orders, setOrders] = useState<Order[]>(() => {
    try {
      const saved = localStorage.getItem(ORDERS_STORAGE_KEY);
      if (saved) return JSON.parse(saved);
      return INITIAL_ORDERS;
    } catch {
      return INITIAL_ORDERS;
    }
  });

  const [activeOrder, setActiveOrder] = useState<Order | null>(null);

  useEffect(() => {
    if (user) {
      localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user));
    } else {
      localStorage.removeItem(USER_STORAGE_KEY);
    }
  }, [user]);

  useEffect(() => {
    localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(orders));
  }, [orders]);

  // Simulate active order progression
  useEffect(() => {
    if (!activeOrder || activeOrder.status === 'delivered' || activeOrder.status === 'cancelled') {
      return;
    }

    const timer = setTimeout(() => {
      if (activeOrder.status === 'created') {
        const updated: Order = { ...activeOrder, status: 'baking' };
        setActiveOrder(updated);
        updateOrderInList(updated);
      } else if (activeOrder.status === 'baking') {
        const updated: Order = { ...activeOrder, status: 'packing' };
        setActiveOrder(updated);
        updateOrderInList(updated);
      } else if (activeOrder.status === 'packing') {
        const updated: Order = { ...activeOrder, status: 'delivering', courierName: 'Дмитрий С.', courierPhone: '+7 (916) 777-12-89' };
        setActiveOrder(updated);
        updateOrderInList(updated);
      }
    }, 7000);

    return () => clearTimeout(timer);
  }, [activeOrder]);

  const updateOrderInList = (order: Order) => {
    setOrders((prev) => prev.map((o) => (o.id === order.id ? order : o)));
  };

  const login = async (emailOrPhone: string): Promise<boolean> => {
    // Simulated realistic login
    const newUser: UserProfile = {
      id: 'user_' + Date.now(),
      name: emailOrPhone.includes('@') ? emailOrPhone.split('@')[0] : 'Пользователь',
      phone: emailOrPhone.includes('@') ? '+7 (999) 000-00-00' : emailOrPhone,
      email: emailOrPhone.includes('@') ? emailOrPhone : 'customer@pizzahub.ru',
      bonusPoints: 150,
      addresses: INITIAL_USER.addresses,
      favoriteIds: ['pizza-1', 'pizza-2'],
    };
    setUser(newUser);
    return true;
  };

  const register = async (name: string, phone: string, email: string): Promise<boolean> => {
    const newUser: UserProfile = {
      id: 'user_' + Date.now(),
      name,
      phone,
      email,
      bonusPoints: 200, // Welcome gift bonus points
      addresses: [],
      favoriteIds: [],
    };
    setUser(newUser);
    return true;
  };

  const loginAsDemo = () => {
    setUser(INITIAL_USER);
  };

  const logout = () => {
    setUser(null);
  };

  const updateProfile = (data: Partial<UserProfile>) => {
    setUser((prev) => (prev ? { ...prev, ...data } : null));
  };

  const addAddress = (addr: Omit<Address, 'id'>) => {
    if (!user) return;
    const newAddr: Address = {
      ...addr,
      id: 'addr_' + Date.now(),
      isDefault: user.addresses.length === 0 || !!addr.isDefault,
    };

    const updatedAddresses = addr.isDefault
      ? user.addresses.map((a) => ({ ...a, isDefault: false })).concat(newAddr)
      : [...user.addresses, newAddr];

    setUser({
      ...user,
      addresses: updatedAddresses,
    });
  };

  const updateAddress = (id: string, updatedFields: Partial<Address>) => {
    if (!user) return;
    const updated = user.addresses.map((addr) => {
      if (addr.id === id) {
        return { ...addr, ...updatedFields };
      }
      if (updatedFields.isDefault) {
        return { ...addr, isDefault: false };
      }
      return addr;
    });
    setUser({ ...user, addresses: updated });
  };

  const deleteAddress = (id: string) => {
    if (!user) return;
    const remaining = user.addresses.filter((a) => a.id !== id);
    if (remaining.length > 0 && !remaining.some((a) => a.isDefault)) {
      remaining[0].isDefault = true;
    }
    setUser({ ...user, addresses: remaining });
  };

  const setDefaultAddress = (id: string) => {
    if (!user) return;
    const updated = user.addresses.map((a) => ({
      ...a,
      isDefault: a.id === id,
    }));
    setUser({ ...user, addresses: updated });
  };

  const toggleFavorite = (productId: string) => {
    if (!user) {
      // If not logged in, log in with demo
      setUser(INITIAL_USER);
    }
    setUser((prev) => {
      if (!prev) return prev;
      const exists = prev.favoriteIds.includes(productId);
      const favoriteIds = exists
        ? prev.favoriteIds.filter((id) => id !== productId)
        : [...prev.favoriteIds, productId];
      return { ...prev, favoriteIds };
    });
  };

  const isFavorite = (productId: string) => {
    return user ? user.favoriteIds.includes(productId) : false;
  };

  const addOrder = (order: Order) => {
    setOrders((prev) => [order, ...prev]);
    setActiveOrder(order);
    // Add cashback bonus points
    if (user && order.bonusEarned > 0) {
      setUser((prev) =>
        prev
          ? {
              ...prev,
              bonusPoints: prev.bonusPoints - (order.bonusUsed || 0) + order.bonusEarned,
            }
          : null
      );
    }
  };

  const updateOrderStatus = (orderId: string, status: OrderStatus) => {
    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, status } : o))
    );
    if (activeOrder && activeOrder.id === orderId) {
      setActiveOrder((prev) => (prev ? { ...prev, status } : null));
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        login,
        register,
        loginAsDemo,
        logout,
        updateProfile,
        addAddress,
        updateAddress,
        deleteAddress,
        setDefaultAddress,
        toggleFavorite,
        isFavorite,
        orders,
        addOrder,
        activeOrder,
        setActiveOrder,
        updateOrderStatus,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
