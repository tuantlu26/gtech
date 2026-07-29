export function cn(...args: (string | undefined | null | false)[]) {
  return args.filter(Boolean).join(' ');
}
// Hàm cn dùng để nối className, thường dùng trong UI.
