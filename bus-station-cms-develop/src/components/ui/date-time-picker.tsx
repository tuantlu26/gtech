import React from 'react'
import DatePicker, { registerLocale } from 'react-datepicker'
import 'react-datepicker/dist/react-datepicker.css'
import { CalendarIcon } from 'lucide-react'
import ReactDOM from 'react-dom'
import { vi } from 'date-fns/locale'

// Đăng ký locale tiếng Việt cho DatePicker
registerLocale('vi', vi)

interface DateTimePickerProps {
  value?: string
  onChange: (date: string) => void
  placeholder: string
  clearable?: boolean // Prop để control việc có thể xóa giá trị hay không
}

// DatePickerField luôn cho phép chọn cả ngày và giờ để filter chính xác theo datetime
const DateTimePicker: React.FC<DateTimePickerProps> = React.memo(
  ({ value, onChange, placeholder, clearable = true }) => {
    const date = value ? new Date(value) : null
    // Custom input để thêm icon calendar và style đẹp hơn
    const CustomInput = React.forwardRef<HTMLButtonElement, any>(
      ({ value, onClick, placeholder }, ref) => (
        <button
          type="button"
          onClick={onClick}
          ref={ref}
          className="w-full flex items-center border rounded-lg px-3 py-2 bg-white text-left focus:outline-none focus:ring-2 focus:ring-primary/50"
        >
          <CalendarIcon className="mr-2 h-4 w-4 text-muted-foreground" />
          <span className={`text-sm ${value ? '' : 'text-muted-foreground'}`}>
            {value || placeholder}
          </span>
        </button>
      ),
    )
    CustomInput.displayName = 'CustomInputDatePicker'
    // Sử dụng ReactDOM.createPortal để render popup ra document.body, tránh bị table che
    return (
      <DatePicker
        selected={date}
        onChange={(date) => onChange(date ? date.toISOString() : '')}
        dateFormat="dd/MM/yyyy, HH:mm"
        showTimeSelect
        timeFormat="HH:mm"
        timeIntervals={1} // Thay đổi từ 15 xuống 1 để cho phép chọn từng phút
        timeCaption="Thời gian" // Đổi text "Time" thành "Thời gian"
        placeholderText={placeholder}
        locale="vi" // Sử dụng locale tiếng Việt
        isClearable={clearable} // Sử dụng prop clearable
        popperClassName="z-[9999]"
        popperPlacement="bottom-start"
        popperContainer={({ children }) =>
          ReactDOM.createPortal(children, document.body)
        }
        customInput={
          <CustomInput
            value={
              date
                ? date.toLocaleString('vi-VN', {
                    year: 'numeric',
                    month: '2-digit',
                    day: '2-digit',
                    hour: '2-digit',
                    minute: '2-digit',
                    hour12: false, // Sử dụng định dạng 24 giờ
                  })
                : ''
            }
            placeholder={placeholder}
          />
        }
      />
    )
  },
)

export default DateTimePicker
