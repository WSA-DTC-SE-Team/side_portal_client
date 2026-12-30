import { LoginClient } from "@/app/(auth)/login/(client)/LoginClient";

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  const { passwordChanged } = await searchParams;
  return <LoginClient passwordChanged={passwordChanged === "1"} />;
}
