import { redirect } from "next/navigation";

/** The public portfolio is now the home page. Keep old links working. */
export default function PortfolioPage() {
  redirect("/");
}
