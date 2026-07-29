import React from 'react';

export function DefaultCatchBoundary({ error }: { error: Error }) {
  return (
    <div className="p-4 text-red-600">
      <h1>Đã có lỗi xảy ra</h1>
      <pre>{error.message}</pre>
    </div>
  );
}
// Component này hiển thị lỗi khi có exception.
