import { cn } from "@utils/helpers";
import Image from "next/image";
import * as React from "react";
import netStarMark from "@/assets/netstar.png";

type Props = {
  size?: "default" | "large";
  mobile?: boolean;
};

export const NetBirdLogo = ({ size = "default", mobile = true }: Props) => {
  const large = size === "large";
  return (
    <span
      className={cn(
        "inline-flex items-center font-semibold tracking-[-0.045em] leading-none text-zinc-950 dark:text-white",
        large ? "gap-2 text-[30px]" : "gap-1.5 text-[23px]",
        mobile && "ml-2 md:ml-0",
      )}
    >
      <Image src={netStarMark} width={large ? 40 : 31} alt="" />
      <span className={cn(mobile && "sr-only md:not-sr-only")}>
        NetStar
      </span>
    </span>
  );
};
