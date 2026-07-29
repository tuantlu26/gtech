import React from 'react';
import { FoodItemsTab } from '../merchant/FoodItemsTab';

/**
 * Demo component để test các tính năng CRUD food items
 * Bao gồm: tạo mới, chỉnh sửa, xóa, highlight/unhighlight, upload ảnh, phân loại tag
 */
export function FoodItemDemo() {
  // Sử dụng merchant ID mẫu để test
  const demoMerchantId = '123e4567-e89b-12d3-a456-426614174000';

  return (
    <div className="container mx-auto p-6">
      <div className="space-y-6">
        {/* Header */}
        <div className="border-b pb-4">
          <h1 className="text-2xl font-bold">Food Items Management Demo</h1>
          <p className="text-gray-600 mt-2">
            Demo để test các tính năng quản lý món ăn: thêm mới, chỉnh sửa, xóa, đánh dấu nổi bật,
            upload ảnh và phân loại tag
          </p>
          <div className="mt-4 p-4 bg-blue-50 rounded-lg">
            <h3 className="font-semibold text-blue-900">Các tính năng có thể test:</h3>
            <ul className="mt-2 text-sm text-blue-800 space-y-1">
              <li>• ✅ Tạo món ăn mới với form validation</li>
              <li>• ✅ Chỉnh sửa thông tin món ăn</li>
              <li>• ✅ Xóa món ăn với confirmation</li>
              <li>• ✅ Xem chi tiết món ăn</li>
              <li>• ✅ Đánh dấu/bỏ đánh dấu món ăn nổi bật</li>
              <li>• ✅ Upload ảnh cho món ăn (JPEG, PNG, WebP)</li>
              <li>• ✅ Phân loại món ăn theo tag (Món ăn, Đồ uống, Topping)</li>
              <li>• ✅ Filter theo loại món, trạng thái và tìm kiếm</li>
              <li>• ✅ Pagination cho danh sách</li>
            </ul>
          </div>
          <div className="mt-4 p-4 bg-green-50 rounded-lg">
            <h3 className="font-semibold text-green-900">🆕 Tính năng mới - Tag Classification:</h3>
            <ul className="mt-2 text-sm text-green-800 space-y-1">
              <li>
                • <strong>Món ăn:</strong> Các món ăn chính như cơm, phở, bánh mì...
              </li>
              <li>
                • <strong>Đồ uống:</strong> Nước uống, cà phê, trà, nước ngọt...
              </li>
              <li>
                • <strong>Topping:</strong> Các món phụ, topping bổ sung...
              </li>
              <li>• Có thể tìm kiếm theo từng loại trong bảng</li>
              <li>• Yêu cầu khi tạo/sửa món ăn: tên, giá, ảnh</li>
            </ul>
          </div>
          <div className="mt-4 p-4 bg-yellow-50 rounded-lg">
            <h3 className="font-semibold text-yellow-900">Lưu ý:</h3>
            <p className="text-sm text-yellow-800">
              Demo này sử dụng đối tác ID:{' '}
              <code className="bg-yellow-200 px-1 rounded">{demoMerchantId}</code>
            </p>
          </div>
        </div>

        {/* Main content */}
        <div className="bg-white rounded-lg border">
          <FoodItemsTab merchantId={demoMerchantId} />
        </div>
      </div>
    </div>
  );
}
