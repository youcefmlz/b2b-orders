import React from "react";
import { View, StyleSheet, Image } from "react-native";
import { RouteProp, useRoute } from "@react-navigation/native";
import { Feather } from "@expo/vector-icons";
import { RootStackParamList } from "@/navigation/RootNavigator";
import { ThemedText } from "@/components/ThemedText";
import { Card } from "@/components/Card";
import { StatusBadge } from "@/components/StatusBadge";
import { useOrders } from "@/contexts/OrdersContext";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius } from "@/constants/theme";
import ScreenScrollView from "@/components/ScreenScrollView";

type OrderDetailScreenRouteProp = RouteProp<RootStackParamList, "OrderDetail">;

export default function OrderDetailScreen() {
  const route = useRoute<OrderDetailScreenRouteProp>();
  const { theme } = useTheme();
  const { orders } = useOrders();

  const order = orders.find((o) => o.id === route.params.orderId);

  if (!order) {
    return (
      <ScreenScrollView>
        <ThemedText>Order not found</ThemedText>
      </ScreenScrollView>
    );
  }

  const statusSteps = ["Pending", "Confirmed", "Delivered"];
  const currentStepIndex = statusSteps.indexOf(order.status);

  return (
    <ScreenScrollView>
      <View style={styles.container}>
        <Card style={styles.section}>
          <ThemedText style={styles.sectionTitle}>Order Status</ThemedText>
          <View style={styles.statusTimeline}>
            {statusSteps.map((step, index) => (
              <View key={step} style={styles.timelineItem}>
                <View
                  style={[
                    styles.timelineCircle,
                    {
                      backgroundColor:
                        index <= currentStepIndex ? theme.primary : theme.border,
                    },
                  ]}
                >
                  {index <= currentStepIndex ? (
                    <Feather name="check" size={12} color="#FFFFFF" />
                  ) : null}
                </View>
                <ThemedText
                  style={[
                    styles.timelineLabel,
                    {
                      color:
                        index <= currentStepIndex ? theme.textPrimary : theme.text,
                      fontWeight: index === currentStepIndex ? "600" : "400",
                    },
                  ]}
                >
                  {step}
                </ThemedText>
                {index < statusSteps.length - 1 ? (
                  <View
                    style={[
                      styles.timelineLine,
                      {
                        backgroundColor:
                          index < currentStepIndex ? theme.primary : theme.border,
                      },
                    ]}
                  />
                ) : null}
              </View>
            ))}
          </View>
        </Card>

        <Card style={styles.section}>
          <ThemedText style={styles.sectionTitle}>Order Information</ThemedText>
          <View style={styles.infoRow}>
            <ThemedText style={styles.infoLabel}>Order Number</ThemedText>
            <ThemedText style={styles.infoValue}>{order.orderNumber}</ThemedText>
          </View>
          <View style={styles.infoRow}>
            <ThemedText style={styles.infoLabel}>Date</ThemedText>
            <ThemedText style={styles.infoValue}>
              {order.date.toLocaleDateString()}
            </ThemedText>
          </View>
          <View style={styles.infoRow}>
            <ThemedText style={styles.infoLabel}>Status</ThemedText>
            <StatusBadge status={order.status} />
          </View>
        </Card>

        <Card style={styles.section}>
          <ThemedText style={styles.sectionTitle}>Items</ThemedText>
          {order.items.map((item, index) => (
            <View
              key={index}
              style={[
                styles.itemRow,
                index < order.items.length - 1 && {
                  borderBottomWidth: 1,
                  borderBottomColor: theme.border,
                },
              ]}
            >
              <Image source={item.product.image} style={styles.itemImage} />
              <View style={styles.itemInfo}>
                <ThemedText style={styles.itemName} numberOfLines={2}>
                  {item.product.name}
                </ThemedText>
                <ThemedText style={styles.itemQuantity}>
                  Qty: {item.quantity}
                </ThemedText>
              </View>
              <ThemedText style={[styles.itemPrice, { color: theme.primary }]}>
                ${(item.product.price * item.quantity).toFixed(2)}
              </ThemedText>
            </View>
          ))}
          <View style={styles.totalRow}>
            <ThemedText style={styles.totalLabel}>Total</ThemedText>
            <ThemedText style={styles.totalValue}>
              ${order.totalAmount.toFixed(2)}
            </ThemedText>
          </View>
        </Card>

        <Card style={styles.section}>
          <ThemedText style={styles.sectionTitle}>Delivery Address</ThemedText>
          <ThemedText style={styles.address}>{order.deliveryAddress}</ThemedText>
        </Card>

        {order.specialInstructions ? (
          <Card style={styles.section}>
            <ThemedText style={styles.sectionTitle}>
              Special Instructions
            </ThemedText>
            <ThemedText style={styles.instructions}>
              {order.specialInstructions}
            </ThemedText>
          </Card>
        ) : null}

        <Card style={styles.section}>
          <ThemedText style={styles.sectionTitle}>Payment Method</ThemedText>
          <View style={styles.paymentRow}>
            <Feather name="dollar-sign" size={20} color={theme.text} />
            <ThemedText style={styles.paymentText}>Cash on Delivery</ThemedText>
          </View>
        </Card>
      </View>
    </ScreenScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: Spacing.lg,
    gap: Spacing.lg,
  },
  section: {
    padding: Spacing.lg,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "700",
    marginBottom: Spacing.md,
  },
  statusTimeline: {
    gap: Spacing.sm,
  },
  timelineItem: {
    flexDirection: "row",
    alignItems: "center",
    position: "relative",
  },
  timelineCircle: {
    width: 24,
    height: 24,
    borderRadius: BorderRadius.full,
    justifyContent: "center",
    alignItems: "center",
    marginRight: Spacing.md,
  },
  timelineLabel: {
    fontSize: 14,
  },
  timelineLine: {
    position: "absolute",
    left: 11,
    top: 24,
    width: 2,
    height: 24,
  },
  infoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: Spacing.sm,
  },
  infoLabel: {
    fontSize: 14,
  },
  infoValue: {
    fontSize: 14,
    fontWeight: "600",
  },
  itemRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: Spacing.md,
  },
  itemImage: {
    width: 50,
    height: 50,
    borderRadius: BorderRadius.xs,
    marginRight: Spacing.md,
  },
  itemInfo: {
    flex: 1,
  },
  itemName: {
    fontSize: 14,
    fontWeight: "600",
    marginBottom: Spacing.xs,
  },
  itemQuantity: {
    fontSize: 12,
  },
  itemPrice: {
    fontSize: 14,
    fontWeight: "700",
  },
  totalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingTop: Spacing.md,
    marginTop: Spacing.md,
    borderTopWidth: 2,
    borderTopColor: "#000",
  },
  totalLabel: {
    fontSize: 16,
    fontWeight: "700",
  },
  totalValue: {
    fontSize: 20,
    fontWeight: "700",
  },
  address: {
    fontSize: 14,
    lineHeight: 20,
  },
  instructions: {
    fontSize: 14,
    lineHeight: 20,
  },
  paymentRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
  },
  paymentText: {
    fontSize: 14,
    fontWeight: "500",
  },
});
