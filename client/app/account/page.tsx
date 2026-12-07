import AccountShell from "@/components/account/AccountShell";
import OrdersList from "@/components/account/OrdersList";

export const metadata = { title: "My Account | FITELLE" };

export default function AccountPage() {
  return (
    <AccountShell>
      <OrdersList />
    </AccountShell>
  );
}
