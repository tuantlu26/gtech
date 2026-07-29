import { useCallback, useMemo, useState } from 'react'
import { toast } from 'sonner'
import { FileSpreadsheet, RefreshCw, Trash2 } from 'lucide-react'
import { RevenueSummaryTable } from './RevenueSummaryTable'
import type {
  RevenueSummaryData,
  RevenueSummaryFilters,
} from '@/lib/parking-service/types/revenue-summary.types'
import type { RevenueSummaryExportHeader } from '@/utils/export-universal'
import { Button } from '@/components/ui/button'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Card, CardContent } from '@/components/ui/card'
import { DateRangePicker } from '@/components/ui/date-range-picker'
import {
  REVENUE_SUMMARY_CATEGORY_LABELS,
  RevenueSummaryCategory,
} from '@/lib/parking-service/types/revenue-summary.types'
import { useRevenueSummary } from '@/hooks/useRevenueSummary'
import { RevenueSummaryService } from '@/lib/parking-service/services/revenue-summary.service'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { IdentityGroupMultiSelect } from '@/components/ui/identity-group-multi-select'
import { useIdentityGroupsForSelect } from '@/hooks/useIdentityGroups'
import { useLanes } from '@/hooks/useParkingDevices'
import { LaneType } from '@/lib/parking-service/types'
import { formatCurrency } from '@/utils/currencyFormatter'

import { MultiSelect } from '@/components/ui/multi-select'
import { useCreators } from '@/hooks/useCreators'

/**
 * Xử lý data cho các tabs có nested rows (Theo người dùng, Theo phí gửi xe)
 * @param data - Mảng dữ liệu từ API
 * @returns Mảng dữ liệu với parent/child rows
 */
const processNestedTabData = (data: Array<any>): Array<RevenueSummaryData> => {
  if (!data.length) return []

  // Group theo identifier (parent group)
  const parentGroups = new Map<string, Array<any>>()

  data.forEach((item) => {
    const parentId = item.identifier
    if (!parentGroups.has(parentId)) {
      parentGroups.set(parentId, [])
    }
    parentGroups.get(parentId)!.push(item)
  })

  const result: Array<RevenueSummaryData> = []

  // Xử lý từng parent group
  parentGroups.forEach((parentItems, parentId) => {
    // Group theo additionalIdentifier (child groups) trong parent
    const childGroups = new Map<string, Array<any>>()

    parentItems.forEach((item) => {
      const childId = item.additionalIdentifier || 'unknown'
      if (!childGroups.has(childId)) {
        childGroups.set(childId, [])
      }
      childGroups.get(childId)!.push(item)
    })

    // Tính tổng cho parent row
    const totalCount = parentItems.reduce(
      (sum, item) => sum + (item.count || 0),
      0,
    )
    const totalAmount = parentItems.reduce(
      (sum, item) => sum + (item.amount || 0),
      0,
    )
    const totalDiscount = parentItems.reduce(
      (sum, item) => sum + (item.discount || 0),
      0,
    )
    const totalEntryAmount = parentItems.reduce(
      (sum, item) => sum + (item.entryAmount || 0),
      0,
    )
    const totalExitAmount = parentItems.reduce(
      (sum, item) => sum + (item.exitAmount || 0),
      0,
    )

    // Tạo parent row
    const parentRow: RevenueSummaryData = {
      identifier: parentId,
      count: totalCount,
      id: parentId,
      name: parentId,
      totalCount,
      totalAmount,
      discountAmount: totalDiscount,
      actualAmount: totalAmount - totalDiscount,
      prePayment: {
        cash: totalEntryAmount,
        qrVimo: 0,
        card: 0,
        epass: 0,
      },
      exitPayment: {
        cash: totalExitAmount,
        qrVimo: 0,
        card: 0,
        epass: 0,
      },
      // Flag để identify parent row
      isParentRow: true,
    }

    result.push(parentRow)

    // Tạo child rows cho mỗi child group
    childGroups.forEach((childItems, childId) => {
      // Merge các item cùng child group
      const childCount = childItems.reduce(
        (sum, item) => sum + (item.count || 0),
        0,
      )
      const childAmount = childItems.reduce(
        (sum, item) => sum + (item.amount || 0),
        0,
      )
      const childDiscount = childItems.reduce(
        (sum, item) => sum + (item.discount || 0),
        0,
      )
      const childEntryAmount = childItems.reduce(
        (sum, item) => sum + (item.entryAmount || 0),
        0,
      )
      const childExitAmount = childItems.reduce(
        (sum, item) => sum + (item.exitAmount || 0),
        0,
      )

      const childRow: RevenueSummaryData = {
        identifier: `${parentId}_${childId}`,
        count: childCount,
        id: `${parentId}_${childId}`,
        name: childId, // Tên child (làn/phí gửi xe)
        additionalIdentifier: childId,
        totalCount: childCount,
        totalAmount: childAmount,
        discountAmount: childDiscount,
        actualAmount: childAmount - childDiscount,
        prePayment: {
          cash: childEntryAmount,
          qrVimo: 0,
          card: 0,
          epass: 0,
        },
        exitPayment: {
          cash: childExitAmount,
          qrVimo: 0,
          card: 0,
          epass: 0,
        },
        // Flag để identify child row
        isChildRow: true,
        parentId: parentId,
      }

      result.push(childRow)
    })
  })

  return result
}

/**
 * Merge các item có cùng identifier trong revenue summary data
 * @param data - Mảng dữ liệu revenue summary từ API
 * @returns Mảng dữ liệu đã merge theo identifier
 */
const mergeRevenueSummaryData = (
  data: Array<any>,
): Array<RevenueSummaryData> => {
  if (data.length === 0) return []

  // Sử dụng Map để group theo identifier
  const mergedMap = new Map<string, RevenueSummaryData>()

  data.forEach((item) => {
    const identifier = item.identifier

    if (mergedMap.has(identifier)) {
      // Merge với item đã có
      const existingItem = mergedMap.get(identifier)!
      mergedMap.set(identifier, {
        ...existingItem,
        count: existingItem.count + (item.count || 0),
        totalCount: (existingItem.totalCount || 0) + (item.count || 0),
        discountAmount:
          (existingItem.discountAmount || 0) + (item.discount || 0),
        totalAmount: (existingItem.totalAmount || 0) + (item.amount || 0),
        actualAmount:
          (existingItem.totalAmount || 0) +
          (item.amount || 0) -
          (existingItem.discountAmount || 0) -
          (item.discount || 0),
        // Merge payment methods
        prePayment: {
          cash: (existingItem.prePayment?.cash || 0) + (item.entryAmount || 0),
          qrVimo: existingItem.prePayment?.qrVimo || 0,
          card: existingItem.prePayment?.card || 0,
          epass: existingItem.prePayment?.epass || 0,
        },
        exitPayment: {
          cash: (existingItem.exitPayment?.cash || 0) + (item.exitAmount || 0),
          qrVimo: existingItem.exitPayment?.qrVimo || 0,
          card: existingItem.exitPayment?.card || 0,
          epass: existingItem.exitPayment?.epass || 0,
        },
      })
    } else {
      // Tạo item mới
      mergedMap.set(identifier, {
        identifier,
        count: item.count || 0,
        id: identifier,
        name: identifier,
        totalCount: item.count || 0,
        totalAmount: item.amount || 0,
        discountAmount: item.discount || 0,
        actualAmount: (item.amount || 0) - (item.discount || 0),
        prePayment: {
          cash: item.entryAmount || 0,
          qrVimo: 0,
          card: 0,
          epass: 0,
        },
        exitPayment: {
          cash: item.exitAmount || 0,
          qrVimo: 0,
          card: 0,
          epass: 0,
        },
      })
    }
  })

  // Chuyển Map về Array và sort theo name
  return Array.from(mergedMap.values()).sort((a, b) =>
    (a.name || '').localeCompare(b.name || '', 'vi', { numeric: true }),
  )
}

// Component báo cáo doanh thu tổng hợp với Excel-like table
export default function RevenueSummaryPage() {
  // State quản lý tab hiện tại
  const [activeTab, setActiveTab] = useState<RevenueSummaryCategory>(
    RevenueSummaryCategory.IDENTITY_GROUP,
  )

  // Tạo default date range
  const defaultDateRange = useMemo(() => {
    const defaultRange = RevenueSummaryService.createDefaultDateRange()
    return {
      fromDate: defaultRange.fromDate.slice(0, 16), // Format for datetime-local
      toDate: defaultRange.toDate.slice(0, 16),
    }
  }, [])

  // State quản lý filters
  const [filters, setFilters] = useState<RevenueSummaryFilters>({
    category: RevenueSummaryCategory.IDENTITY_GROUP,
    ...defaultDateRange,
    searchText: '',
  })

  // Fetch data cho dropdown filters
  const { data: identityGroups = [] } = useIdentityGroupsForSelect()
  const { data: lanes = [], isLoading: isLoadingLanes } = useLanes()
  // Hook để lấy danh sách người tạo (users + clients)
  const { creators } = useCreators()

  // Tạo options cho dropdown người tạo (users + clients)
  const creatorOptions = useMemo(() => {
    const result = creators.map((creator) => ({
      id: creator.value,
      name: creator.label,
    }))

    return result
  }, [creators])

  // Lấy dữ liệu từ API thực tế
  const {
    data: apiData,
    isLoading,
    error,
    refetch,
  } = useRevenueSummary(filters)

  // Xử lý thay đổi filters
  const handleFiltersChange = useCallback(
    (newFilters: Partial<RevenueSummaryFilters>) => {
      setFilters((prev) => ({
        ...prev,
        ...newFilters,
      }))
    },
    [],
  )

  // Xử lý thay đổi identity group filter (multi-select)
  const handleIdentityGroupChange = useCallback(
    (values: Array<string>) => {
      handleFiltersChange({ groupId: values.join(',') })
    },
    [handleFiltersChange],
  )

  // Cập nhật filters khi chuyển tab
  const handleTabChange = useCallback((value: string) => {
    const newCategory = parseInt(value) as RevenueSummaryCategory
    setActiveTab(newCategory)
    setFilters((prev) => ({
      ...prev,
      category: newCategory,
    }))
  }, [])

  // Xử lý reset filters
  const handleResetFilters = useCallback(() => {
    setFilters({
      category: activeTab,
      ...defaultDateRange,
      searchText: '',
      groupId: '',
      laneId: '',
      createdBy: [],
    })
  }, [activeTab, defaultDateRange])

  // Dữ liệu từ API response - xử lý theo từng tab
  const tableData: Array<RevenueSummaryData> = useMemo(() => {
    if (!apiData?.data) return []

    // Tab "Theo người dùng" và "Theo phí gửi xe" cần xử lý nested rows
    if (
      activeTab === RevenueSummaryCategory.USER ||
      activeTab === RevenueSummaryCategory.PARKING_FEE
    ) {
      return processNestedTabData(apiData.data)
    }

    // Các tab khác merge các item có cùng identifier
    return mergeRevenueSummaryData(apiData.data)
  }, [apiData, activeTab])

  // Tính số bộ lọc đang được áp dụng
  const activeFiltersCount = useMemo(() => {
    let count = 0

    // Nhóm định danh
    if (filters.groupId?.trim()) {
      count++
    }

    // Làn ra
    if (filters.laneId?.trim()) {
      count++
    }

    // Người tạo
    if (filters.createdBy && filters.createdBy.length > 0) {
      count++
    }

    // Khoảng thời gian (từ ngày và đến ngày tính là 1 filter)
    if (filters.fromDate || filters.toDate) {
      count++
    }

    return count
  }, [filters])

  // Xử lý export excel
  const handleExportExcel = useCallback(async () => {
    try {
      // Hiển thị toast đang xuất file
      toast.info('Đang xuất file excel...', {
        description: 'Vui lòng chờ trong giây lát',
      })

      // Kiểm tra có data để export không
      if (!tableData.length) {
        toast.error('Không có dữ liệu để xuất', {
          description: 'Vui lòng thử lại sau khi có dữ liệu',
        })
        return
      }

      // Tạo report info
      const reportInfo = {
        title: `Báo cáo doanh thu - ${REVENUE_SUMMARY_CATEGORY_LABELS[activeTab]}`,
        dateRange: {
          fromDate: filters.fromDate,
          toDate: filters.toDate,
        },
        exportedAt: new Date().toISOString(),
      }

      // Function format currency như trên web
      const formatRevenueCurrency = (
        value: number | undefined | null,
      ): string => {
        const numValue = Number(value) || 0
        return numValue === 0 ? '0' : formatCurrency(numValue)
      }

      // Tạo header đúng theo tab
      const getHeaderForTab = (tabId: RevenueSummaryCategory) => {
        switch (tabId) {
          case RevenueSummaryCategory.IDENTITY_GROUP:
            return 'Nhóm định danh'
          case RevenueSummaryCategory.LANE:
            return 'Làn'
          case RevenueSummaryCategory.USER:
            return 'Người dùng'
          case RevenueSummaryCategory.PARKING_FEE:
            return 'Phí gửi xe'
          default:
            return 'Tên'
        }
      }

      // Tạo export data dựa trên tab
      const exportData = (() => {
        if (
          activeTab === RevenueSummaryCategory.USER ||
          activeTab === RevenueSummaryCategory.PARKING_FEE
        ) {
          // Xử lý nested rows cho tab "Theo người dùng" và "Theo phí gửi xe"
          // Chỉ export child rows, bỏ parent rows trống
          let parentRowCount = 0
          let currentParentName = ''

          return tableData
            .filter((item) => item.isChildRow) // Chỉ lấy child rows
            .map((item, index) => {
              // Tăng STT khi gặp parent mới
              if (item.parentId !== currentParentName) {
                parentRowCount++
                currentParentName = item.parentId || ''
              }

              const row: any = {
                STT:
                  index === 0 ||
                  item.parentId !==
                    tableData.filter((x) => x.isChildRow)[index - 1]?.parentId
                    ? parentRowCount
                    : '', // Chỉ hiển thị STT cho child đầu tiên của mỗi parent
                [getHeaderForTab(activeTab)]:
                  index === 0 ||
                  item.parentId !==
                    tableData.filter((x) => x.isChildRow)[index - 1]?.parentId
                    ? item.parentId || '-' // Hiển thị tên parent cho child đầu tiên
                    : '', // Các child khác để trống
                [activeTab === RevenueSummaryCategory.USER ? 'Làn' : 'Phí']:
                  item.name || item.identifier || '-', // Hiển thị tên child
                'Số lượt ra': (item.totalCount || 0).toLocaleString(),
                'Tổng doanh thu': formatRevenueCurrency(item.totalAmount || 0),
                'Giảm giá': formatRevenueCurrency(item.discountAmount || 0),
                'Doanh thu thực': formatRevenueCurrency(item.actualAmount || 0),
                // Trả trước columns
                'Tiền mặt (Trả trước)': formatRevenueCurrency(
                  item.prePayment?.cash || 0,
                ),
                'QR Vimo (Trả trước)': formatRevenueCurrency(
                  item.prePayment?.qrVimo || 0,
                ),
                'Thẻ NH (Trả trước)': formatRevenueCurrency(
                  item.prePayment?.card || 0,
                ),
                'EPASS (Trả trước)': formatRevenueCurrency(
                  item.prePayment?.epass || 0,
                ),
                // Thu tại bốt columns
                'Tiền mặt (Thu tại bốt)': formatRevenueCurrency(
                  item.exitPayment?.cash || 0,
                ),
                'QR Vimo (Thu tại bốt)': formatRevenueCurrency(
                  item.exitPayment?.qrVimo || 0,
                ),
                'Thẻ NH (Thu tại bốt)': formatRevenueCurrency(
                  item.exitPayment?.card || 0,
                ),
                'EPASS (Thu tại bốt)': formatRevenueCurrency(
                  item.exitPayment?.epass || 0,
                ),
              }
              return row
            })
        } else {
          // Xử lý bình thường cho các tab khác
          return tableData.map((item, index) => {
            const row: any = {
              STT: index + 1,
              [getHeaderForTab(activeTab)]: item.name || item.identifier || '-',
              'Số lượt ra': (item.totalCount || 0).toLocaleString(),
              'Tổng doanh thu': formatRevenueCurrency(item.totalAmount || 0),
              'Giảm giá': formatRevenueCurrency(item.discountAmount || 0),
              'Doanh thu thực': formatRevenueCurrency(item.actualAmount || 0),
              // Trả trước columns
              'Tiền mặt (Trả trước)': formatRevenueCurrency(
                item.prePayment?.cash || 0,
              ),
              'QR Vimo (Trả trước)': formatRevenueCurrency(
                item.prePayment?.qrVimo || 0,
              ),
              'Thẻ NH (Trả trước)': formatRevenueCurrency(
                item.prePayment?.card || 0,
              ),
              'EPASS (Trả trước)': formatRevenueCurrency(
                item.prePayment?.epass || 0,
              ),
              // Thu tại bốt columns
              'Tiền mặt (Thu tại bốt)': formatRevenueCurrency(
                item.exitPayment?.cash || 0,
              ),
              'QR Vimo (Thu tại bốt)': formatRevenueCurrency(
                item.exitPayment?.qrVimo || 0,
              ),
              'Thẻ NH (Thu tại bốt)': formatRevenueCurrency(
                item.exitPayment?.card || 0,
              ),
              'EPASS (Thu tại bốt)': formatRevenueCurrency(
                item.exitPayment?.epass || 0,
              ),
            }
            return row
          })
        }
      })()

      // Tạo headers theo định dạng Excel 2 tầng
      const headers: Array<RevenueSummaryExportHeader> = (() => {
        const baseHeaders =
          activeTab === RevenueSummaryCategory.USER ||
          activeTab === RevenueSummaryCategory.PARKING_FEE
            ? [
                { label: 'STT', key: 'STT' },
                {
                  label: getHeaderForTab(activeTab),
                  key: getHeaderForTab(activeTab),
                },
                {
                  label:
                    activeTab === RevenueSummaryCategory.USER ? 'Làn' : 'Phí',
                  key:
                    activeTab === RevenueSummaryCategory.USER ? 'Làn' : 'Phí',
                },
                { label: 'Số lượt ra', key: 'Số lượt ra' },
                { label: 'Tổng doanh thu', key: 'Tổng doanh thu' },
                { label: 'Giảm giá', key: 'Giảm giá' },
                { label: 'Doanh thu thực', key: 'Doanh thu thực' },
              ]
            : [
                { label: 'STT', key: 'STT' },
                {
                  label: getHeaderForTab(activeTab),
                  key: getHeaderForTab(activeTab),
                },
                { label: 'Số lượt ra', key: 'Số lượt ra' },
                { label: 'Tổng doanh thu', key: 'Tổng doanh thu' },
                { label: 'Giảm giá', key: 'Giảm giá' },
                { label: 'Doanh thu thực', key: 'Doanh thu thực' },
              ]

        const paymentHeaders = [
          // Headers cho payment group
          {
            label: 'Trả trước',
            key: 'prePayment',
            isGroupHeader: true,
            subHeaders: [
              { label: 'Tiền mặt', key: 'Tiền mặt (Trả trước)' },
              { label: 'QR Vimo', key: 'QR Vimo (Trả trước)' },
              { label: 'Thẻ NH', key: 'Thẻ NH (Trả trước)' },
              { label: 'EPASS', key: 'EPASS (Trả trước)' },
            ],
          },
          {
            label: 'Thu tại bốt',
            key: 'exitPayment',
            isGroupHeader: true,
            subHeaders: [
              { label: 'Tiền mặt', key: 'Tiền mặt (Thu tại bốt)' },
              { label: 'QR Vimo', key: 'QR Vimo (Thu tại bốt)' },
              { label: 'Thẻ NH', key: 'Thẻ NH (Thu tại bốt)' },
              { label: 'EPASS', key: 'EPASS (Thu tại bốt)' },
            ],
          },
        ]

        return [...baseHeaders, ...paymentHeaders]
      })()

      // Tính tổng số cho footer (như trên web)
      const totalCount = tableData.reduce(
        (sum, item) => sum + (item.totalCount || 0),
        0,
      )
      const totalAmount = tableData.reduce(
        (sum, item) => sum + (item.totalAmount || 0),
        0,
      )
      const totalDiscountAmount = tableData.reduce(
        (sum, item) => sum + (item.discountAmount || 0),
        0,
      )
      const totalActualAmount = tableData.reduce(
        (sum, item) => sum + (item.actualAmount || 0),
        0,
      )
      const totalPrePaymentCash = tableData.reduce(
        (sum, item) => sum + (item.prePayment?.cash || 0),
        0,
      )
      const totalPrePaymentQrVimo = tableData.reduce(
        (sum, item) => sum + (item.prePayment?.qrVimo || 0),
        0,
      )
      const totalPrePaymentCard = tableData.reduce(
        (sum, item) => sum + (item.prePayment?.card || 0),
        0,
      )
      const totalPrePaymentEpass = tableData.reduce(
        (sum, item) => sum + (item.prePayment?.epass || 0),
        0,
      )
      const totalExitPaymentCash = tableData.reduce(
        (sum, item) => sum + (item.exitPayment?.cash || 0),
        0,
      )
      const totalExitPaymentQrVimo = tableData.reduce(
        (sum, item) => sum + (item.exitPayment?.qrVimo || 0),
        0,
      )
      const totalExitPaymentCard = tableData.reduce(
        (sum, item) => sum + (item.exitPayment?.card || 0),
        0,
      )
      const totalExitPaymentEpass = tableData.reduce(
        (sum, item) => sum + (item.exitPayment?.epass || 0),
        0,
      )

      // Tạo footer data theo cấu trúc header 2 tầng
      const footerData = (() => {
        if (
          activeTab === RevenueSummaryCategory.USER ||
          activeTab === RevenueSummaryCategory.PARKING_FEE
        ) {
          // Footer cho nested tabs - "Tổng số" chiếm 3 ô đầu
          return {
            STT: 'Tổng số',
            [getHeaderForTab(activeTab)]: '', // Để trống để merge với STT
            [activeTab === RevenueSummaryCategory.USER ? 'Làn' : 'Phí']: '', // Để trống để merge với STT
            'Số lượt ra': totalCount.toLocaleString(),
            'Tổng doanh thu': formatRevenueCurrency(totalAmount),
            'Giảm giá': formatRevenueCurrency(totalDiscountAmount),
            'Doanh thu thực': formatRevenueCurrency(totalActualAmount),
            // Trả trước columns
            'Tiền mặt (Trả trước)': formatRevenueCurrency(totalPrePaymentCash),
            'QR Vimo (Trả trước)': formatRevenueCurrency(totalPrePaymentQrVimo),
            'Thẻ NH (Trả trước)': formatRevenueCurrency(totalPrePaymentCard),
            'EPASS (Trả trước)': formatRevenueCurrency(totalPrePaymentEpass),
            // Thu tại bốt columns
            'Tiền mặt (Thu tại bốt)':
              formatRevenueCurrency(totalExitPaymentCash),
            'QR Vimo (Thu tại bốt)': formatRevenueCurrency(
              totalExitPaymentQrVimo,
            ),
            'Thẻ NH (Thu tại bốt)': formatRevenueCurrency(totalExitPaymentCard),
            'EPASS (Thu tại bốt)': formatRevenueCurrency(totalExitPaymentEpass),
          }
        } else {
          // Footer cho các tab khác
          return {
            STT: 'Tổng số',
            [getHeaderForTab(activeTab)]: tableData.length,
            'Số lượt ra': totalCount.toLocaleString(),
            'Tổng doanh thu': formatRevenueCurrency(totalAmount),
            'Giảm giá': formatRevenueCurrency(totalDiscountAmount),
            'Doanh thu thực': formatRevenueCurrency(totalActualAmount),
            // Trả trước columns
            'Tiền mặt (Trả trước)': formatRevenueCurrency(totalPrePaymentCash),
            'QR Vimo (Trả trước)': formatRevenueCurrency(totalPrePaymentQrVimo),
            'Thẻ NH (Trả trước)': formatRevenueCurrency(totalPrePaymentCard),
            'EPASS (Trả trước)': formatRevenueCurrency(totalPrePaymentEpass),
            // Thu tại bốt columns
            'Tiền mặt (Thu tại bốt)':
              formatRevenueCurrency(totalExitPaymentCash),
            'QR Vimo (Thu tại bốt)': formatRevenueCurrency(
              totalExitPaymentQrVimo,
            ),
            'Thẻ NH (Thu tại bốt)': formatRevenueCurrency(totalExitPaymentCard),
            'EPASS (Thu tại bốt)': formatRevenueCurrency(totalExitPaymentEpass),
          }
        }
      })()

      // Tính tổng tiền trả trước và thu tại bốt
      const totalPrePaymentAmount =
        totalPrePaymentCash +
        totalPrePaymentQrVimo +
        totalPrePaymentCard +
        totalPrePaymentEpass
      const totalExitPaymentAmount =
        totalExitPaymentCash +
        totalExitPaymentQrVimo +
        totalExitPaymentCard +
        totalExitPaymentEpass

      // Tạo footer summary rows
      const footerPrePaymentSummary = (() => {
        const baseData = {
          STT: 'Tổng tiền trả trước:',
          'Số lượt ra': '',
          'Tổng doanh thu': '',
          'Giảm giá': '',
          'Doanh thu thực': '',
          'Tiền mặt (Trả trước)': '',
          'QR Vimo (Trả trước)': '',
          'Thẻ NH (Trả trước)': '',
          'EPASS (Trả trước)': '',
          'Tiền mặt (Thu tại bốt)': '',
          'QR Vimo (Thu tại bốt)': '',
          'Thẻ NH (Thu tại bốt)': '',
          'EPASS (Thu tại bốt)': '',
        }

        if (
          activeTab === RevenueSummaryCategory.USER ||
          activeTab === RevenueSummaryCategory.PARKING_FEE
        ) {
          // Cho nested tabs - cột thứ 2 hiển thị giá trị
          return {
            ...baseData,
            [getHeaderForTab(activeTab)]: formatRevenueCurrency(
              totalPrePaymentAmount,
            ),
            [activeTab === RevenueSummaryCategory.USER ? 'Làn' : 'Phí']: '',
          }
        } else {
          // Cho các tab khác
          return {
            ...baseData,
            [getHeaderForTab(activeTab)]: formatRevenueCurrency(
              totalPrePaymentAmount,
            ),
          }
        }
      })()

      const footerExitPaymentSummary = (() => {
        const baseData = {
          STT: 'Tổng tiền thu tại bốt:',
          'Số lượt ra': '',
          'Tổng doanh thu': '',
          'Giảm giá': '',
          'Doanh thu thực': '',
          'Tiền mặt (Trả trước)': '',
          'QR Vimo (Trả trước)': '',
          'Thẻ NH (Trả trước)': '',
          'EPASS (Trả trước)': '',
          'Tiền mặt (Thu tại bốt)': '',
          'QR Vimo (Thu tại bốt)': '',
          'Thẻ NH (Thu tại bốt)': '',
          'EPASS (Thu tại bốt)': '',
        }

        if (
          activeTab === RevenueSummaryCategory.USER ||
          activeTab === RevenueSummaryCategory.PARKING_FEE
        ) {
          // Cho nested tabs - cột thứ 2 hiển thị giá trị
          return {
            ...baseData,
            [getHeaderForTab(activeTab)]: formatRevenueCurrency(
              totalExitPaymentAmount,
            ),
            [activeTab === RevenueSummaryCategory.USER ? 'Làn' : 'Phí']: '',
          }
        } else {
          // Cho các tab khác
          return {
            ...baseData,
            [getHeaderForTab(activeTab)]: formatRevenueCurrency(
              totalExitPaymentAmount,
            ),
          }
        }
      })()

      // Thêm tất cả footer vào exportData
      const exportDataWithFooter = [
        ...exportData,
        footerData,
        footerPrePaymentSummary,
        footerExitPaymentSummary,
      ]

      // Import functions để download Excel (riêng cho Revenue Summary)
      const { downloadRevenueSummaryExcelFile, generateFilenameFromFilters } =
        await import('@/utils/export-universal')

      // Generate filename
      const filename = generateFilenameFromFilters(
        `Báo cáo doanh thu theo ${getHeaderForTab(activeTab).toLowerCase().replace(/\s+/g, '_')}`,
        filters,
      )

      // Download file Excel
      downloadRevenueSummaryExcelFile(
        exportDataWithFooter,
        headers,
        filename,
        reportInfo,
      )

      toast.success('Đã xuất thành công', {
        description: `File excel đã được tải xuống với ${tableData.length} dòng dữ liệu`,
      })
    } catch (error) {
      console.error('Export Excel error:', error)
      toast.error('Có lỗi xảy ra khi xuất Excel', {
        description: 'Vui lòng thử lại sau',
      })
    }
  }, [activeTab, filters, tableData])

  // Xử lý reload
  const handleReload = useCallback(() => {
    // TODO: Implement reload
    refetch()
  }, [refetch])

  return (
    <div className="flex flex-col p-4 gap-4">
      {/* Header */}
      <div className="flex justify-between items-center">
        <Tabs value={activeTab.toString()} onValueChange={handleTabChange}>
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger
              className="cursor-pointer rounded-md"
              value={RevenueSummaryCategory.IDENTITY_GROUP.toString()}
            >
              {
                REVENUE_SUMMARY_CATEGORY_LABELS[
                  RevenueSummaryCategory.IDENTITY_GROUP
                ]
              }
            </TabsTrigger>
            <TabsTrigger
              className="cursor-pointer rounded-md"
              value={RevenueSummaryCategory.LANE.toString()}
            >
              {REVENUE_SUMMARY_CATEGORY_LABELS[RevenueSummaryCategory.LANE]}
            </TabsTrigger>
            <TabsTrigger
              className="cursor-pointer rounded-md"
              value={RevenueSummaryCategory.USER.toString()}
            >
              {REVENUE_SUMMARY_CATEGORY_LABELS[RevenueSummaryCategory.USER]}
            </TabsTrigger>
            <TabsTrigger
              className="cursor-pointer rounded-md"
              value={RevenueSummaryCategory.PARKING_FEE.toString()}
            >
              {
                REVENUE_SUMMARY_CATEGORY_LABELS[
                  RevenueSummaryCategory.PARKING_FEE
                ]
              }
            </TabsTrigger>
          </TabsList>
        </Tabs>
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={handleResetFilters}
            className="cursor-pointer relative font-bold text-sm"
          >
            <Trash2 className="h-4 w-4" />
            Xóa bộ lọc
            {activeFiltersCount > 0 && (
              <span className="absolute -top-2 -right-2 bg-[#53c41a] text-white text-xs rounded-full h-5 w-5 flex items-center justify-center font-medium">
                {activeFiltersCount}
              </span>
            )}
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={handleReload}
            className="cursor-pointer font-bold text-sm"
          >
            <RefreshCw className="h-4 w-4" />
            Tải lại
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={handleExportExcel}
            className="cursor-pointer font-bold text-sm"
          >
            <FileSpreadsheet className="h-4 w-4" />
            Xuất excel
          </Button>
        </div>
      </div>

      {/* Filters */}
      <div className="border border-gray-200 rounded-lg p-2">
        <div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
            {/* Nhóm định danh */}
            <div className="space-y-2 w-full">
              <label className="text-sm font-medium text-gray-700">
                Nhóm định danh
              </label>
              <IdentityGroupMultiSelect
                options={identityGroups.map((group) => ({
                  id: group.id,
                  name: group.name,
                  vehicleTypeLabel:
                    group.vehicleType === 0
                      ? 'Ô tô'
                      : group.vehicleType === 1
                        ? 'Xe máy'
                        : 'Xe đạp',
                  type: group.type,
                }))}
                selectedValues={
                  filters.groupId?.split(',').filter(Boolean) || []
                }
                onSelectionChange={handleIdentityGroupChange}
                placeholder="Chọn nhóm định danh..."
                className="w-full"
              />
            </div>

            {/* Làn ra */}
            <div className="space-y-2 w-full">
              <label className="text-sm font-medium text-gray-700">
                Làn ra
              </label>
              <Select
                value={filters.laneId || ''}
                onValueChange={(value) =>
                  handleFiltersChange({ laneId: value })
                }
                disabled={isLoadingLanes}
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Tất cả" />
                </SelectTrigger>
                <SelectContent>
                  {lanes
                    .filter((lane) => lane.laneType !== LaneType.ENTRY) // Chỉ hiển thị làn ra
                    .map((lane) => (
                      <SelectItem key={lane.id} value={lane.id}>
                        {lane.name}
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>
            </div>

            {/* Người tạo */}
            <div className="space-y-2 w-full">
              <label className="text-sm font-medium text-gray-700">
                Người tạo
              </label>
              <MultiSelect
                options={creatorOptions}
                selectedValues={filters.createdBy || []}
                onSelectionChange={(values) =>
                  handleFiltersChange({ createdBy: values })
                }
                placeholder="Tất cả"
                className="w-full"
              />
            </div>

            {/* Date Range */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700">
                Phạm vi thời gian
              </label>
              <DateRangePicker
                fromValue={filters.fromDate}
                toValue={filters.toDate}
                onFromChange={(date) =>
                  handleFiltersChange({
                    fromDate: date ? date.slice(0, 16) : undefined,
                  })
                }
                onToChange={(date) =>
                  handleFiltersChange({
                    toDate: date ? date.slice(0, 16) : undefined,
                  })
                }
                onSubmit={(fromDate, toDate) => {
                  handleFiltersChange({
                    fromDate: fromDate ? fromDate.slice(0, 16) : undefined,
                    toDate: toDate ? toDate.slice(0, 16) : undefined,
                  })
                }}
                fromPlaceholder="Chọn ngày bắt đầu"
                toPlaceholder="Chọn ngày kết thúc"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Excel-like Table - Dùng chung cho tất cả tabs */}
      <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
        <RevenueSummaryTable
          key={activeTab} // Force re-render khi chuyển tab
          data={tableData}
          isLoading={isLoading}
          category={activeTab.toString()}
          filters={filters}
        />
      </div>

      {/* Error handling */}
      {error && (
        <Card className="border-red-200 bg-red-50">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div className="text-red-600">
                Có lỗi xảy ra khi tải dữ liệu: {error.message}
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={handleReload}
                className="text-red-600 border-red-600 hover:bg-red-50"
              >
                Thử lại
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
