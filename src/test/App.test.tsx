import { cleanup, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import App from '../App'
import { ExplorePage } from '../pages/ExplorePage'
import { ProductCard } from '../components/ProductCard'
import { demoProducts } from '../services/demoData'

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

  it('filters only the explicitly demonstrative stores by category', async () => {
    render(
      <MemoryRouter initialEntries={['/explorar?categoria=Padaria']}>
        <ExplorePage />
      </MemoryRouter>,
    )
    expect(await screen.findByText('Padaria Exemplo')).toBeInTheDocument()
    expect(screen.queryByText('Mercado Exemplo')).not.toBeInTheDocument()
  })

  it('does not present a nonfunctional purchase button as active', () => {
    render(
      <MemoryRouter>
        <ProductCard product={demoProducts[0]} />
      </MemoryRouter>,
    )
    expect(screen.getByRole('button', { name: /Compras indisponíveis/i })).toBeDisabled()
  })
})
