import { useEffect } from "react";

/**
 * Hook lắng nghe click ngoài 1 element (ref), sẽ gọi callback khi click ngoài.
 * Dùng để đóng popup/modal/dropdown.
 * @param ref - React ref của element cần theo dõi
 * @param callback - Hàm callback khi click ngoài
 */
export function useClickOutside<T extends HTMLElement>(
  ref: React.RefObject<T>,
  callback: () => void
) {
  useEffect(() => {
    function handleClick(event: MouseEvent) {
      // Nếu ref hiện tại tồn tại và click không nằm trong element đó
      if (ref.current && !ref.current.contains(event.target as Node)) {
        callback();
      }
    }
    document.addEventListener("mousedown", handleClick);
    return () => {
      document.removeEventListener("mousedown", handleClick);
    };
  }, [ref, callback]);
}
