import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { MagnifyingGlassIcon } from "@phosphor-icons/react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface SearchBarProps {
  className?: string;
  inputClassName?: string;
  buttonText?: string;
  placeholder?: string;
  size?: "default" | "lg";
}

export default function SearchBar({
  className,
  inputClassName,
  buttonText = "Search",
  placeholder = "Search products...",
  size = "default",
}: SearchBarProps) {
  const [searchValue, setSearchValue] = useState("");
  const navigate = useNavigate();

  const searchOnSubmit = () => {
    const trimmed = searchValue.trim();
    if (trimmed) {
      navigate(`/products?search=${encodeURIComponent(trimmed)}`);
    } else {
      navigate("/products");
    }
  };

  return (
    <div className={cn("flex items-center gap-2", className)}>
      <div className="relative flex-1">
        <MagnifyingGlassIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input
          placeholder={placeholder}
          className={cn("pl-9", size === "lg" ? "h-11" : "h-9", inputClassName)}
          value={searchValue}
          onChange={(e) => setSearchValue(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") searchOnSubmit();
          }}
        />
      </div>
      <Button
        size={size === "lg" ? "lg" : "default"}
        className={size === "lg" ? "h-11 px-6" : ""}
        onClick={searchOnSubmit}
      >
        {buttonText}
      </Button>
    </div>
  );
}
