import { useEffect, useState } from "react";

/** 用户头像：有 url 显示图片（加载失败一次性回退首字母，不重试防循环），无 url 显示首字母。
    尺寸/圆角/背景由调用方 className 决定（.uc-av / .av 等既有样式）。 */
export function Avatar({ url, letter, className }: { url: string | null; letter: string; className: string }) {
  const [failed, setFailed] = useState(false);
  useEffect(() => setFailed(false), [url]);
  const showImage = Boolean(url) && !failed;
  return (
    <div className={className}>
      {showImage ? <img src={url ?? undefined} alt="" onError={() => setFailed(true)} /> : letter}
    </div>
  );
}
