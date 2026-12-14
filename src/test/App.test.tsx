import { cleanup, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import userEvent from '@testing-library/user-event'
import App from '../App'
import { ExplorePage } from '../pages/ExplorePage'
import { ProductCard } from '../components/ProductCard'
import { demoProducts } from '../services/demoData'
import { CartProvider } from '../contexts/CartContext'
import { CartPage } from '../pages/CartPage'
import { MerchantPage } from '../pages/MerchantPage'

describe('ZUPPI', () => {
  afterEach(cleanup)

  beforeEach(() => {
    sessionStorage.setItem('zuppi-splash-seen', '1')
  })

  it('renders ZUPPI marketplace home with identified demo content', async () => {
    render(
      <MemoryRouter>
        <App />
      </MemoryRouter>,
    )
    expect(screen.getByText(/Tudo perto de você/i)).toBeInTheDocument()
    expect(await screen.findByText('Hortifruti Exemplo')).toBeInTheDocument()
  })

  it('renders the category screen', () => {
    render(
      <MemoryRouter initialEntries={['/categorias']}>
        <App />
      </MemoryRouter>,
    )
    expect(screen.getByRole('heading', { name: 'Categorias' })).toBeInTheDocument()
  })

  it('fails closed on protected administration without an authenticated backend', async () => {
    render(
      <MemoryRouter initialEntries={['/administracao']}>
        <App />
      </MemoryRouter>,
    )
    expect(await screen.findByRole('heading', { name: 'Bem-vindo de volta' })).toBeInTheDocument()
  })

  it('fails closed on the merchant panel without an authenticated backend', async () => {
    render(
      <MemoryRouter initialEntries={['/comerciante']}>
        <App />
      </MemoryRouter>,
    )
    expect(await screen.findByRole('heading', { name: 'Bem-vindo de volta' })).toBeInTheDocument()
  })

  it('shows a useful empty-cart state before products are selected', () => {
    render(
      <MemoryRouter initialEntries={['/carrinho']}>
        <App />
      </MemoryRouter>,
    )
    expect(screen.getByText('Seu carrinho está vazio')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Explorar lojas' })).toHaveAttribute('href', '/explorar')
  })

  it('filters only the explicitly demonstrative stores by category', async () => {
    render(
      <MemoryRouter initialEntries={['/explorar?categoria=Padaria']}>
        <CartProvider><ExplorePage /></CartProvider>
      </MemoryRouter>,
    )
    expect(await screen.findByText('Padaria Exemplo')).toBeInTheDocument()
    expect(screen.queryByText('Mercado Exemplo')).not.toBeInTheDocument()
  })

  it('adds products to the cart without creating an order', async () => {
    const user = userEvent.setup()
    render(
      <MemoryRouter>
        <CartProvider>
          <ProductCard product={{ ...demoProducts[0], storeId: 'demo-hortifruti' }} />
          <CartPage />
        </CartProvider>
      </MemoryRouter>,
    )
    await user.click(screen.getByRole('button', { name: /Adicionar Tomate italiano ao carrinho/i }))
    expect(await screen.findByText('Seu carrinho')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Remover Tomate italiano/i })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Continuar para pedido/i })).toBeDisabled()
  })

  it('searches demonstration products and preserves the category filter', async () => {
    const user = userEvent.setup()
    render(
      <MemoryRouter initialEntries={['/explorar?categoria=Hortifruti']}>
        <CartProvider><ExplorePage /></CartProvider>
      </MemoryRouter>,
    )
    await user.type(await screen.findByRole('textbox', { name: 'Buscar lojas e produtos' }), 'tomate')
    expect(await screen.findByText('Tomate italiano')).toBeInTheDocument()
    expect(screen.queryByText('Padaria Exemplo')).not.toBeInTheDocument()
  })

  it('shows the merchant integration boundary when Supabase is not configured', async () => {
    render(<MerchantPage />)
    expect(await screen.findByText(/Configure o Supabase para acessar dados e operações reais/i)).toBeInTheDocument()
  })
})
