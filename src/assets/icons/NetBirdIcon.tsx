import Image from "next/image";
import * as React from "react";
import { memo } from "react";
import netStarMark from "@/assets/netstar.png";

type Props = {
  size?: number;
  className?: string;
};
function NetBirdIcon({ size = 16, className }: Props) {
  return (
    <Image
      src={netStarMark}
      alt="NetStar"
      width={size}
      className={className}
    />
  );
}

export default memo(NetBirdIcon);
