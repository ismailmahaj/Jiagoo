import { redirect } from "next/navigation";

type Props = { searchParams: Promise<{ projet?: string }> };

export default async function LegacyDon({ searchParams }: Props) {
  const { projet } = await searchParams;
  redirect(projet ? `/faire-un-don?projet=${encodeURIComponent(projet)}` : "/faire-un-don");
}
