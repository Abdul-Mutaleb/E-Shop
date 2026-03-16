import { createContext, useContext, useState, useEffect } from 'react'
import { cartAPI } from '../services/api'
import { useAuth } from './AuthContext'

const CartContext = createContext(null)

export function CartProvider({ children }) {
  const { user }                          = useAuth()
  const [cartItems, setCartItems]         = useState([])
  const [cartTotal, setCartTotal]         = useState(0)
  const [cartLoading, setCartLoading]     = useState(false)

  useEffect(() => {
    if (user) {
      fetchCart()
    } else {
      setCartItems([])
      setCartTotal(0)
    }
  }, [user])

  const fetchCart = async () => {
    setCartLoading(true)
    try {
      const res = await cartAPI.get()
      setCartItems(res.data.items)
      setCartTotal(res.data.total)
    } catch (err) {
      console.error('Failed to fetch cart:', err)
    } finally {
      setCartLoading(false)
    }
  }

  const addToCart = async (productId, quantity = 1) => {
    try {
      await cartAPI.add(productId, quantity)
      await fetchCart()
      return { success: true }
    } catch (err) {
      return { success: false, message: err.response?.data?.message || 'Failed to add item' }
    }
  }

  const updateQuantity = async (cartItemId, quantity) => {
    try {
      await cartAPI.update(cartItemId, quantity)
      await fetchCart()
    } catch (err) {
      console.error('Failed to update quantity:', err)
    }
  }

  const removeFromCart = async (cartItemId) => {
    try {
      await cartAPI.remove(cartItemId)
      await fetchCart()
    } catch (err) {
      console.error('Failed to remove item:', err)
    }
  }

  const clearCartLocally = () => {
    setCartItems([])
    setCartTotal(0)
  }

  return (
    <CartContext.Provider value={{
      cartItems,
      cartTotal,
      cartLoading,
      cartCount: cartItems.length,
      addToCart,
      updateQuantity,
      removeFromCart,
      fetchCart,
      clearCartLocally,
    }}>
      {children}
    </CartContext.Provider>
  )
}

export const useCart = () => useContext(CartContext)