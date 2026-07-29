import { useState } from 'react'
import WhiteListPage from '@/components/white-black-list/WhiteListPage'
import BlackListPage from '@/components/white-black-list/BlackListPage'
import CustomerListPage from '@/components/white-black-list/CustomerListPage'

const tabs = [
  { key: 'customer', label: 'Khách' },
  { key: 'white-list', label: 'Danh sách ưu tiên' },
  { key: 'black-list', label: 'Danh sách đen' },
]

export default function WhiteBlackListPage() {
  const [activeTab, setActiveTab] = useState('customer')

  return (
    <div className="w-full h-full p-5">
      <p className="text-2xl font-extrabold mb-3">Danh sách đối tượng</p>
      <div className="w-full h-[calc(100vh-250px)] bg-white">
        <div className="flex border-b bg-white mb-4 w-full">
          <div className="flex w-fit gap-2">
            {tabs.map((tab) => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={`relative w-fit py-2 px-4 text-sm font-bold transition-colors
                  ${
                    activeTab === tab.key
                      ? 'text-[#181818]'
                      : 'text-[#7C7B7B] font-semibold'
                  }
                `}
                style={{ outline: 'none' }}
              >
                {tab.label}
                {activeTab === tab.key && (
                  <span className="absolute left-0 bottom-0 w-full h-[2px] bg-[#2D5BFF] rounded-t" />
                )}
              </button>
            ))}
          </div>
        </div>
        <div className="h-fit">
          {activeTab === 'customer' && <CustomerListPage />}
          {activeTab === 'white-list' && <WhiteListPage />}
          {activeTab === 'black-list' && <BlackListPage />}
        </div>
      </div>
    </div>
  )
}
