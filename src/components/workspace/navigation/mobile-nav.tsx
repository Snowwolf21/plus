import { Button } from "@/components/ui/button";
import { Icon } from "../icon";
import type { NavigationProps } from "./nav-items";

export function MobileNav({ navItems, section, onNavigate }: NavigationProps) {
  return (
    <nav aria-label="Mobile workspace navigation" className="sticky top-15 z-10 hidden gap-1 overflow-x-auto border-b border-soft bg-surface px-3 py-1 max-sm:flex">
      {navItems.map((item) => (
        <Button
          aria-current={section === item.id ? "page" : undefined}
          className={`shrink-0 ${
            section === item.id ? "bg-accent-wash text-accent-strong" : ""
          }`}
          key={item.id}
          onClick={() => onNavigate(item.id)}
          size="mobile-nav"
          type="button"
          variant="ghost"
        >
          <Icon name={item.icon} size={15} />
          {item.label}
          {item.badge ? (
            <span className="grid min-w-5 place-items-center rounded-full bg-accent px-1 text-[10px] font-semibold text-white">
              {item.badge}
            </span>
          ) : null}
        </Button>
      ))}
    </nav>
  );
}
