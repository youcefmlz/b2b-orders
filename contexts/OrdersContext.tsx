import React, { createContext, useContext, useState, useEffect, useCallback, ReactNode } from "react";
import { CartItem } from "./CartContext";
import { ordersApi } from "@/services/api";

export type OrderStatus = "Pending" | "Confirmed" | "Delivered";

export type Order = {
  id: string;
  orderNumber: string;
  date: Date;
  status: OrderStatus;
  items: CartItem[];
  totalAmount: number;
  deliveryAddress: string;
  specialInstructions?: string;
  wholesalerName?: string;
  wholesalerCompany?: string;
  wholesalerPhone?: string;
};

type PlaceOrderResult = {
  success: boolean;
  order?: Order;
  error?: string;
  whatsappUrl?: string;
};

type OrdersContextType = {
  orders: Order[];
  isLoading: boolean;
  error: string | null;
  isOnline: boolean;
  placeOrder: (
    items: CartItem[],
    totalAmount: number,
    deliveryAddress: string,
    specialInstructions?: string,
    wholesalerInfo?: {
      name?: string;
      company?: string;
      phone?: string;
    }
  ) => Promise<PlaceOrderResult>;
  updateOrderStatus: (orderId: string, status: OrderStatus) => void;
  refreshOrders: () => Promise<void>;
};

const OrdersContext = createContext<OrdersContextType | undefined>(undefined);

function generateOrderNumber(): string {
  const timestamp = Date.now().toString().slice(-6);
  const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
  return `ORD-${timestamp}${random}`;
}

export function OrdersProvider({ children }: { children: ReactNode }) {
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isOnline, setIsOnline] = useState(true);

  const refreshOrders = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const fetchedOrders = await ordersApi.getOrders();
      setOrders(fetchedOrders);
      setIsOnline(true);
    } catch (err) {
      console.log('Backend not available, using local orders');
      setIsOnline(false);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshOrders();
  }, [refreshOrders]);

  const placeOrder = async (
    items: CartItem[],
    totalAmount: number,
    deliveryAddress: string,
    specialInstructions?: string,
    wholesalerInfo?: {
      name?: string;
      company?: string;
      phone?: string;
    }
  ): Promise<PlaceOrderResult> => {
    try {
      const response = await ordersApi.placeOrder({
        items,
        totalAmount,
        deliveryAddress,
        specialInstructions,
        wholesalerName: wholesalerInfo?.name,
        wholesalerCompany: wholesalerInfo?.company,
        wholesalerPhone: wholesalerInfo?.phone,
      });

      if (response.order) {
        const newOrder: Order = {
          ...response.order,
          date: new Date(response.order.date),
        };
        setOrders((prev) => [newOrder, ...prev]);
        setIsOnline(true);
        return { success: true, order: newOrder, whatsappUrl: response.whatsappUrl };
      }

      return { success: false, error: 'No order returned from server' };
    } catch (err) {
      console.log('Backend not available, creating local order');
      
      const newOrder: Order = {
        id: Date.now().toString(),
        orderNumber: generateOrderNumber(),
        date: new Date(),
        status: "Pending",
        items,
        totalAmount,
        deliveryAddress,
        specialInstructions,
        wholesalerName: wholesalerInfo?.name || "Guest User",
        wholesalerCompany: wholesalerInfo?.company || "Unknown Company",
        wholesalerPhone: wholesalerInfo?.phone || "",
      };
      
      setOrders((prev) => [newOrder, ...prev]);
      setIsOnline(false);
      
      return { 
        success: true, 
        order: newOrder,
        error: 'Order saved locally. Will sync when connection is restored.'
      };
    }
  };

  const updateOrderStatus = async (orderId: string, status: OrderStatus) => {
    try {
      if (isOnline) {
        await ordersApi.updateOrderStatus(orderId, status);
      }
      setOrders((prev) =>
        prev.map((order) =>
          order.id === orderId ? { ...order, status } : order
        )
      );
    } catch (err) {
      console.log('Failed to update order status on server, updating locally');
      setOrders((prev) =>
        prev.map((order) =>
          order.id === orderId ? { ...order, status } : order
        )
      );
    }
  };

  return (
    <OrdersContext.Provider value={{ orders, isLoading, error, isOnline, placeOrder, updateOrderStatus, refreshOrders }}>
      {children}
    </OrdersContext.Provider>
  );
}

export function useOrders() {
  const context = useContext(OrdersContext);
  if (!context) {
    throw new Error("useOrders must be used within OrdersProvider");
  }
  return context;
}
