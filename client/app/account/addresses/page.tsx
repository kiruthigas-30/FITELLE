import AccountShell from "@/components/account/AccountShell";
import AddressesClient from "@/components/account/AddressesClient";

export const metadata = { title: "Saved Addresses | FITELLE" };

export default function AddressesPage() {
  return (
    <AccountShell>
      <AddressesClient />
    </AccountShell>
  );
}
