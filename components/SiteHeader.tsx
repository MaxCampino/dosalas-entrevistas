import Image from "next/image";
import Link from "next/link";

export function SiteHeader() {
  return (
    <header className="border-b border-dosalas-gris-1 px-6 py-4">
      <Link href="/" className="inline-block">
        <Image
          src="/dosalas-logo.png"
          alt="Dos Alas"
          width={110}
          height={24}
          className="h-5 w-auto"
        />
      </Link>
    </header>
  );
}
