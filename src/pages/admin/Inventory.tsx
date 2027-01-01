import { Link } from 'react-router'
import Manage, { useList } from '../Manage'
import { Active, activeBadge, Badge, Choice, day, Field, money, Tabs, useCanChange, useOptions } from './fields'

const tabs = <Tabs links={[['../inventory', 'Products'], ['../inventory/stock', 'Stock changes']]} />

interface Product {
  id: number
  name: string
  category: string | null
  supplier: string | null
  costPrice: number
  salePrice: number
  lowStockAt: number
  stock: number
  isActive: boolean
}

export function Products() {
  return (
    <>
      {tabs}
      <Manage<Product>
        title="Inventory"
        noun="product"
        path="admin/products"
        intro="What you sell or use up. To change how many you have, add a stock change."
        canChange={useCanChange('Inventory')}
        columns={['Name', 'Category', 'Supplier', 'In stock', 'Cost price', 'Sale price', 'Stock value', 'Status']}
        cells={(p) => [
          p.name, p.category, p.supplier,
          p.isActive && p.stock <= p.lowStockAt ? <Badge tone="warn">Low: {p.stock}</Badge> : p.stock,
          money(p.costPrice), money(p.salePrice), money(p.stock * p.costPrice), activeBadge(p.isActive),
        ]}
        fields={(p) => (
          <>
            <Field label="Product name" name="name" defaultValue={p?.name} required autoFocus />
            <Field label="Category (optional)" name="category" defaultValue={p?.category ?? ''} />
            <Field label="Supplier (optional)" name="supplier" defaultValue={p?.supplier ?? ''} />
            <Field label="Cost price (optional)" name="costPrice" type="number" min={0} step="0.01" defaultValue={p?.costPrice ?? ''} />
            <Field label="Sale price (optional)" name="salePrice" type="number" min={0} step="0.01" defaultValue={p?.salePrice ?? ''} />
            <Field label="Warn when this many or fewer are left" name="lowStockAt" type="number" min={0} max={1000000} defaultValue={p?.lowStockAt ?? 5} required />
            <Active value={p?.isActive} label="Active: in use" />
          </>
        )}
      />
    </>
  )
}

interface Movement {
  id: number
  productName: string
  kind: string
  quantity: number
  happenedOn: string
  note: string | null
}

export function Stock() {
  const { options, blocked } = useOptions()
  const products = useList<Product>('admin/products')
  return (
    <>
      {tabs}
      <Manage<Movement>
        title="Stock changes"
        noun="stock change"
        path="admin/stock"
        intro="Everything that came in or went out. A sale here changes the stock only. It is not counted as income."
        canChange={useCanChange('Inventory')}
        blocked={blocked || products.error || (!products.items && 'Loading…') || (products.items?.length === 0 && <>First add <Link to="../inventory?add">a product</Link>.</>)}
        canEdit={() => false}
        columns={['Product', 'Date', 'What', 'Change', 'Note']}
        cells={(m) => [m.productName, day(m.happenedOn), m.kind, m.quantity > 0 ? `+${m.quantity}` : m.quantity, m.note]}
        fields={() => (
          <>
            <Choice label="Product" name="productId" options={products.items?.filter((p) => p.isActive)} />
            <Choice label="What happened" name="kind" options={['Received', 'Sold', 'Used', 'Correction']} value="Received" />
            <Field label="How many (a correction can be negative)" name="quantity" type="number" step={1} required />
            <Field label="Date" name="happenedOn" type="date" defaultValue={options?.today} required />
            <Field label="Note (optional)" name="note" wide />
          </>
        )}
      />
    </>
  )
}
