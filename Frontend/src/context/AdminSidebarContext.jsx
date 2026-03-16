import { createContext, useContext, useState } from 'react'

const AdminSidebarContext = createContext(null)

export function AdminSidebarProvider({ children }) {
  const [collapsed,  setCollapsed]  = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)

  return (
    <AdminSidebarContext.Provider value={{
      collapsed,  setCollapsed,
      mobileOpen, setMobileOpen,
      toggleCollapse: () => setCollapsed(c => !c),
      openMobile:     () => setMobileOpen(true),
      closeMobile:    () => setMobileOpen(false),
    }}>
      {children}
    </AdminSidebarContext.Provider>
  )
}

export const useAdminSidebar = () => useContext(AdminSidebarContext)