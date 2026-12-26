import Image from "next/image";
import { useState } from "react";

interface AccountBadgeProps {
  name: string | null;
  photoUrl: string | null;
}

/** 顯示 Google 帳號的名稱與頭像；手機寬度有限，只顯示頭像。刻意不顯示 Email。 */
export function AccountBadge({ name, photoUrl }: AccountBadgeProps) {
  const [photoFailed, setPhotoFailed] = useState(false);
  const displayName = name?.trim() || "我的帳號";
  return (
    <span className="flex min-w-0 items-center gap-2 text-sm text-muted-foreground">
      {photoUrl && !photoFailed ? (
        <Image
          src={photoUrl}
          alt=""
          width={32}
          height={32}
          unoptimized
          // Google 頭像帶有來源網址時偶爾會被拒絕
          referrerPolicy="no-referrer"
          onError={() => setPhotoFailed(true)}
          className="size-8 shrink-0 rounded-full object-cover"
        />
      ) : (
        <span
          aria-hidden
          className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary font-medium text-primary-foreground"
        >
          {Array.from(displayName)[0].toUpperCase()}
        </span>
      )}
      <span className="sr-only truncate sm:not-sr-only sm:max-w-40 sm:truncate">{displayName}</span>
    </span>
  );
}
