import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it } from 'vitest'
import App from '../App'

describe('Mercado Primavera', () => {
  beforeEach(() => {
    sessionStorage.setItem('mp-splash-seen', '1')
  })

  it('renders the marketplace home with demo content', () => {
    render(
      <MemoryRouter>
        <App />
      </MemoryRouter>,
    )
    expect(screen.getByText(/Tudo perto de você/i)).toBeInTheDocument()
    expect(screen.getByText('Hortifruti Verde')).toBeInTheDocument()
  })

  it('renders the demo category screen', () => {
    window.history.pushState({}, '', '/categorias')
    render(
      <MemoryRouter initialEntries={['/categorias']}>
        <App />
      </MemoryRouter>,
    )
    expect(screen.getByRole('heading', { name: 'Categorias' })).toBeInTheDocument()
  })
})
