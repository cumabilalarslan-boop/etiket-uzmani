"use client";

import { useState } from "react";
import { BadgeCheck } from "lucide-react";
import { APP_CONFIG } from "@/config/app.config";

type AvatarSize = "xs" | "sm" | "md" | "lg";

interface EngineerAvatarProps {
  size?: AvatarSize;
  showVerified?: boolean;
  className?: string;
}

const SIZE_CLASSES: Record<
  AvatarSize,
  { box: string; text: string; badge: string; icon: string }
> = {
  xs: {
    box: "h-7 w-7",
    text: "text-[11px]",
    badge: "-bottom-0.5 -right-0.5 h-3.5 w-3.5",
    icon: "h-2.5 w-2.5",
  },
  sm: {
    box: "h-9 w-9",
    text: "text-xs",
    badge: "-bottom-0.5 -right-0.5 h-4 w-4",
    icon: "h-3 w-3",
  },
  md: {
    box: "h-11 w-11",
    text: "text-sm",
    badge: "-bottom-0.5 -right-0.5 h-4.5 w-4.5",
    icon: "h-3 w-3",
  },
  lg: {
    box: "h-14 w-14",
    text: "text-lg",
    badge: "-bottom-0.5 -right-0.5 h-5 w-5",
    icon: "h-3.5 w-3.5",
  },
};

/**
 * Tekstil Mühendisi Zeynep Sim Arslan küçük logo/portre rozeti.
 * `public/images/zeynep-avatar.jpg` eklendiğinde fotoğrafı otomatik gösterir;
 * fotoğraf henüz yüklenmemişse zarif editoryal monogram rozetini (ZS) kullanır.
 */
export function EngineerAvatar({
  size = "sm",
  showVerified = false,
  className = "",
}: EngineerAvatarProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const styles = SIZE_CLASSES[size];

  return (
    <span
      className={`relative inline-flex shrink-0 items-center justify-center rounded-full ${styles.box} ${className}`}
    >
      <span
        className={`relative flex h-full w-full items-center justify-center overflow-hidden rounded-full bg-gradient-to-br from-[#164237] via-[#1D5B4C] to-[#C97D16] ring-2 ring-[#E09F3E]/75 shadow-xs`}
      >
        {!imgFailed ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={APP_CONFIG.expert.avatarPath}
            alt={`${APP_CONFIG.expert.fullName} — ${APP_CONFIG.expert.title}`}
            onError={() => setImgFailed(true)}
            className="h-full w-full object-cover object-center"
          />
        ) : (
          <span
            className={`font-serif font-semibold tracking-tight text-[#FAF7F2] select-none ${styles.text}`}
          >
            {APP_CONFIG.expert.monogram}
          </span>
        )}
      </span>

      {showVerified && (
        <span
          aria-hidden="true"
          className={`absolute flex items-center justify-center rounded-full bg-white text-emerald-brand shadow-xs ${styles.badge}`}
        >
          <BadgeCheck className={styles.icon} strokeWidth={2.3} />
        </span>
      )}
    </span>
  );
}
