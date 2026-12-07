import AccountShell from "@/components/account/AccountShell";
import FitFeedbackClient from "@/components/account/FitFeedbackClient";

export const metadata = { title: "Fit Feedback | FITELLE" };

export default function FitFeedbackPage() {
  return (
    <AccountShell>
      <FitFeedbackClient />
    </AccountShell>
  );
}
