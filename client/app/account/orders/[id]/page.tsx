import AccountShell from "@/components/account/AccountShell";
import OrderTracking from "@/components/account/OrderTracking";

export const metadata = { title: "Order Tracking | FITELLE" };

export default function OrderPage({ params }: { params: { id: string } }) {
  return (
    <AccountShell>
      <OrderTracking orderId={params.id} />
    </AccountShell>
  );
}
