import SecuritySearchTabs from './SecuritySearchTabs'
import SearchResultList from './SearchResultList'
import ImageDetailCard from './ImageDetailCard'

export default function SecuritySearch() {
  return (
    <div className="p-5 w-full h-full">
      <p className="text-2xl font-extrabold mb-3">Tra cứu an ninh</p>
      <div className="flex gap-3 h-[calc(100vh-800px)]">
        <SecuritySearchTabs />
        <SearchResultList />
        <ImageDetailCard />
      </div>
    </div>
  )
}
