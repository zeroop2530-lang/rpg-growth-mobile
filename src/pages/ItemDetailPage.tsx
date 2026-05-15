import { useParams, useNavigate } from 'react-router-dom'
import { useInventoryStore } from '../stores/inventoryStore'
import PixelCard from '../components/ui/PixelCard'
import PixelButton from '../components/ui/PixelButton'
import { RARITY_LABELS, RARITY_COLORS, ITEM_CATEGORIES } from '../lib/constants'
import { formatDateCN } from '../lib/utils'

export default function ItemDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { items, toggleEquip, deleteItem } = useInventoryStore()
  const item = items.find((i) => i.id === id)

  if (!item) {
    return (
      <div className="text-center py-8">
        <p className="font-mono text-rpg-text/50">物品不存在</p>
        <PixelButton className="mt-4" onClick={() => navigate('/backpack')}>返回背包</PixelButton>
      </div>
    )
  }

  const catLabel = ITEM_CATEGORIES.find((c) => c.value === item.category)?.label || item.category

  return (
    <div className="max-w-md mx-auto space-y-6 pb-16 md:pb-0">
      <div className="flex items-center gap-3">
        <PixelButton variant="default" className="text-[9px]" onClick={() => navigate('/backpack')}>
          ← 返回
        </PixelButton>
      </div>

      <PixelCard rarity={item.rarity} className="text-center">
        <span className="text-6xl block mb-4">{item.icon}</span>
        <h2 className="font-pixel text-sm text-rpg-gold mb-2">{item.name}</h2>
        <p className="font-mono text-sm mb-4" style={{ color: RARITY_COLORS[item.rarity] }}>
          {RARITY_LABELS[item.rarity]} · {catLabel}
        </p>
        {item.description && (
          <p className="font-mono text-sm text-rpg-text/70 mb-4">{item.description}</p>
        )}
        <div className="flex justify-center gap-4 text-[10px] font-mono text-rpg-text/50 mb-4">
          <span>数量：{item.quantity}</span>
          <span>获得：{formatDateCN(item.acquired_date)}</span>
        </div>
        <div className="flex gap-2 justify-center">
          <PixelButton
            variant={item.is_equipped ? 'green' : 'gold'}
            onClick={() => toggleEquip(item.id)}
          >
            {item.is_equipped ? '已装备' : '装备'}
          </PixelButton>
          <PixelButton
            variant="red"
            onClick={() => { deleteItem(item.id); navigate('/backpack') }}
          >
            删除
          </PixelButton>
        </div>
      </PixelCard>
    </div>
  )
}
