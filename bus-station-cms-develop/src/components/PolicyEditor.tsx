import MDEditor from '@uiw/react-md-editor'
import '@uiw/react-md-editor/markdown-editor.css'

interface PolicyEditorProps {
  value: string
  onChange: (value: string) => void
  placeholder?: string
  height?: number
}

const DEFAULT_PLACEHOLDER = `# Chính sách nhà xe

## Quy định chung
- Không hút thuốc trên xe
- Đúng giờ là ưu tiên hàng đầu
- Thái độ phục vụ chuyên nghiệp

## An toàn
- Kiểm tra xe định kỳ
- Tuân thủ tốc độ quy định

## Dịch vụ khách hàng
- Thái độ lịch sự, nhiệt tình
- Hỗ trợ khách hàng khi cần thiết
- Giữ gìn vệ sinh trên xe

## Vi phạm và xử lý
- Cảnh cáo lần đầu
- Phạt tiền lần thứ hai
- Sa thải nếu vi phạm nghiêm trọng`

export function PolicyEditor({
  value,
  onChange,
  placeholder = DEFAULT_PLACEHOLDER,
  height = 400,
}: PolicyEditorProps) {
  return (
    <div className="policy-editor">
      <MDEditor
        value={value}
        onChange={(val) => onChange(val || '')}
        height={height}
        data-color-mode="light"
        preview="edit"
        hideToolbar={false}
        visibleDragbar={false}
        textareaProps={{
          placeholder,
          style: {
            fontSize: 14,
            lineHeight: 1.6,
            fontFamily:
              'ui-monospace, SFMono-Regular, "SF Mono", Monaco, Consolas, "Liberation Mono", "Courier New", monospace',
          },
        }}
      />
      <p className="text-sm text-muted-foreground mt-2">
        Chính sách và quy định của nhà xe (hỗ trợ định dạng Markdown). Bạn có
        thể sử dụng các công cụ ở trên để định dạng văn bản hoặc nhập trực tiếp
        markdown.
      </p>
    </div>
  )
}
