import Image from "next/image";
import Link from "next/link";

type Props = {
  className?: string;
  showText?: boolean;
};

export function Logo({ className = "", showText = true }: Props) {
  return (
    <Link href="/" className={`group flex items-center gap-2.5 ${className}`}>
      <span className="relative flex h-9 w-9 items-center justify-center overflow-hidden rounded-xl shadow-sm ring-1 ring-brand-200/60 transition group-hover:shadow-md group-hover:ring-brand-300 dark:ring-brand-500/30 dark:group-hover:ring-brand-400/50">
        <Image
          src="/icon.png"
          alt=""
          width={36}
          height={36}
          priority
          className="h-9 w-9"
        />
      </span>
      {showText && (
        <span className="font-display text-lg font-bold tracking-tight text-brand-700 dark:text-brand-300">
          Inbox Lenz
        </span>
      )}
    </Link>
  );
}
