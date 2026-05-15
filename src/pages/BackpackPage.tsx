import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useInventoryStore } from '../stores/inventoryStore'
import PixelCard from '../components/ui/PixelCard'
import PixelButton from '../components/ui/PixelButton'
import PixelInput from '../components/ui/PixelInput'
import PixelModal from '../components/ui/PixelModal'
import { ITEM_CATEGORIES, RARITY_LABELS, RARITY_COLORS } from '../lib/constants'
import type { ItemCategory, Rarity } from '../lib/types'

export default function BackpackPage() {
  const { items, loadItems, addItem, toggleEquip } = useInventoryStore()
  const [showForm, setShowForm] = useState(false)
  const [catFilter, setCatFilter] = useState<ItemCategory | 'all'>('all')
  const [rarityFilter, setRarityFilter] = useState<Rarity | 'all'>('all')
  const [form, setForm] = useState({ name: '', description: '', category: 'other' as ItemCategory, rarity: 'common' as Rarity, icon: '📦', quantity: 1 })

  useEffect(() => { loadItems() }, [])

  const handleAdd = async () => {
    if (!form.name.trim()) return
    await addItem({ ...form, is_equipped: false, acquired_date: new Date().toISOString().slice(0, 10) })
    setShowForm(false)
    setForm({ name: '', description: '', category: 'other', rarity: 'common', icon: '📦', quantity: 1 })
  }

  const filtered = items.filter((item) => {
    if (catFilter !== 'all' && item.category !== catFilter) return false
    if (rarityFilter !== 'all' && item.rarity !== rarityFilter) return false
    return true
  })

  return (
    <div className="space-y-6 pb-16 md:pb-0">
      <div className="flex items-center justify-between">
        <h2 className="font-pixel text-lg text-rpg-gold">背包</h2>
        <PixelButton variant="gold" className="text-[9px]" onClick={() => setShowForm(true)}>
          + 添加
        </PixelButton>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-2">
        <div className="flex gap-1 flex-wrap">
          <button className={`pixel-btn text-[8px] px-2 py-1 ${catFilter === 'all' ? 'bg-rpg-gold text-rpg-bg' : ''}`} onClick={() => setCatFilter('all')}>全部</button>
          {ITEM_CATEGORIES.map((c) => (
            <button
              key={c.value}
              className={`pixel-btn text-[8px] px-2 py-1 ${catFilter === c.value ? 'bg-rpg-gold text-rpg-bg' : ''}`}
              onClick={() => setCatFilter(c.value)}
            >
              {c.label}
            </button>
          ))}
        </div>
        <div className="flex gap-1 flex-wrap">
          <button className={`pixel-btn text-[8px] px-2 py-1 ${rarityFilter === 'all' ? 'bg-rpg-gold text-rpg-bg' : ''}`} onClick={() => setRarityFilter('all')}>全部</button>
          {(Object.keys(RARITY_LABELS) as Rarity[]).map((r) => (
            <button
              key={r}
              className={`pixel-btn text-[8px] px-2 py-1 ${rarityFilter === r ? 'bg-rpg-gold text-rpg-bg' : ''}`}
              style={rarityFilter === r ? {} : { borderColor: RARITY_COLORS[r] }}
              onClick={() => setRarityFilter(r)}
            >
              {RARITY_LABELS[r]}
            </button>
          ))}
        </div>
      </div>

      {/* Grid */}
      {filtered.length === 0 ? (
        <p className="font-mono text-rpg-text/50 text-center py-8">背包空空~ 点"+ 添加"放入你的第一件物品吧</p>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
          {filtered.map((item) => (
            <PixelCard key={item.id} rarity={item.rarity} className="relative group">
              <Link to={`/backpack/${item.id}`} className="block">
                <div className="text-center mb-2">
                  <span className="text-3xl">{item.icon}</span>
                  {item.is_equipped && (
                    <span className="absolute top-1 right-1 font-pixel text-[7px] text-rpg-gold bg-rpg-bg pixel-border-sm px-1">
                      E
                    </span>
                  )}
                </div>
                <h3 className="font-pixel text-[9px] text-center truncate">{item.name}</h3>
                <p className="font-mono text-[9px] text-center mt-1" style={{ color: RARITY_COLORS[item.rarity] }}>
                  {RARITY_LABELS[item.rarity]}
                </p>
                {item.quantity > 1 && (
                  <p className="font-pixel text-[8px] text-rpg-text/50 text-center">×{item.quantity}</p>
                )}
              </Link>
              <PixelButton
                variant={item.is_equipped ? 'green' : 'default'}
                className="text-[7px] px-1 py-0.5 mt-2 w-full"
                onClick={(e) => { e.preventDefault(); toggleEquip(item.id) }}
              >
                {item.is_equipped ? '已装备' : '装备'}
              </PixelButton>
            </PixelCard>
          ))}
        </div>
      )}

      <PixelModal open={showForm} onClose={() => setShowForm(false)} title="添加物品">
        <div className="space-y-4">
          <PixelInput label="名称" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <PixelInput label="描述" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          <PixelInput label="图标" value={form.icon} onChange={(e) => setForm({ ...form, icon: e.target.value })} />
          <div>
            <label className="font-pixel text-[10px] text-rpg-text/70">分类</label>
            <div className="flex gap-2 mt-1 flex-wrap">
              {ITEM_CATEGORIES.map((c) => (
                <button
                  key={c.value}
                  className={`pixel-btn text-[9px] px-2 py-1 ${form.category === c.value ? 'bg-rpg-gold text-rpg-bg' : ''}`}
                  onClick={() => setForm({ ...form, category: c.value })}
                >
                  {c.label}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="font-pixel text-[10px] text-rpg-text/70">稀有度</label>
            <div className="flex gap-2 mt-1 flex-wrap">
              {(Object.keys(RARITY_LABELS) as Rarity[]).map((r) => (
                <button
                  key={r}
                  className={`pixel-btn text-[9px] px-2 py-1 ${form.rarity === r ? 'bg-rpg-gold text-rpg-bg' : ''}`}
                  style={form.rarity === r ? {} : { borderColor: RARITY_COLORS[r] }}
                  onClick={() => setForm({ ...form, rarity: r })}
                >
                  {RARITY_LABELS[r]}
                </button>
              ))}
            </div>
          </div>
          <PixelInput label="数量" type="number" min="1" value={form.quantity} onChange={(e) => setForm({ ...form, quantity: +e.target.value })} />
          <PixelButton variant="gold" onClick={handleAdd}>保存</PixelButton>
        </div>
      </PixelModal>
    </div>
  )
}
