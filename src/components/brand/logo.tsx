import { PanelsTopLeft } from "lucide-react";
import Link from "next/link";

type BrandLogoProps = { href?: string; subtitle?: string };

const BrandLogo = ({ href, subtitle }: BrandLogoProps) => {
  return (
    <Link href={href || "/"} className="flex min-w-0 items-center gap-2.5">
      <span className="grid size-8 shrink-0 place-items-center rounded-md bg-sidebar-primary text-sidebar-primary-foreground">
        <PanelsTopLeft aria-hidden="true" className="size-5" />
      </span>
      <div className="min-w-0">
        <p className="text-sm font-bold">PEN Global</p>
        {subtitle && <p className="text-xs text-muted-foreground">{subtitle}</p>}
      </div>
    </Link>
  );
};

export default BrandLogo;
