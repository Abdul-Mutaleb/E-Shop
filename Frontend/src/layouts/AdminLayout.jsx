import { useState, useEffect } from 'react'
import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const NAV_ITEMS = [
  { path: '/admin',            label: '📊 Dashboard',  exact: true },
  { path: '/admin/products',   label: '📦 Products'              },
  { path: '/admin/categories', label: '🗂️ Categories'            },
]

const FULL = 250  // expanded sidebar width (px)
const MINI = 56   // collapsed icon-only width (px)

export default function AdminLayout() {
  const { user, logout }            = useAuth()
  const navigate                    = useNavigate()
  const location                    = useLocation()
  const [collapsed, setCollapsed]   = useState(false)   // desktop collapse
  const [mobileOpen, setMobileOpen] = useState(false)   // mobile overlay
  const [isMobile, setIsMobile]     = useState(window.innerWidth < 992)

  // Track window resize
  useEffect(() => {
    const onResize = () => {
      const mobile = window.innerWidth < 992
      setIsMobile(mobile)
      if (!mobile) setMobileOpen(false)
    }
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])

  // Close mobile sidebar on route change
  useEffect(() => { setMobileOpen(false) }, [location.pathname])

  const handleLogout = async () => {
    await logout()
    navigate('/login', { replace: true })
  }

  const isActive  = (path, exact) =>
    exact ? location.pathname === path : location.pathname.startsWith(path)
  const sideWidth  = collapsed ? MINI : FULL
  const showLabel  = !collapsed          // hide text when collapsed
  const mainLeft   = isMobile ? 0 : sideWidth

  /* ── shared inline styles ── */
  const sideStyle = {
    position:      'fixed',
    top:           0,
    left:          0,
    height:        '100vh',
    width:         `${isMobile ? FULL : sideWidth}px`,
    background:    '#0f172a',
    zIndex:        1050,
    display:       'flex',
    flexDirection: 'column',
    overflowY:     'auto',
    overflowX:     'hidden',
    transition:    'width .25s ease, transform .25s ease',
    transform:     isMobile
      ? (mobileOpen ? 'translateX(0)' : 'translateX(-100%)')
      : 'translateX(0)',
    boxShadow: '4px 0 24px rgba(0,0,0,.18)',
  }

  return (
    <div style={{ minHeight: '100vh', background: '#f8fafc' }}>

      {/* ══ MOBILE OVERLAY ══ */}
      {isMobile && mobileOpen && (
        <div onClick={() => setMobileOpen(false)} style={{
          position: 'fixed', inset: 0,
          background: 'rgba(0,0,0,.55)',
          zIndex: 1040,
          backdropFilter: 'blur(3px)',
        }} />
      )}

      {/* ══ SIDEBAR ══ */}
      <aside style={sideStyle}>

        {/* Logo row */}
        <div style={{
          padding:        '14px 10px',
          borderBottom:   '1px solid rgba(255,255,255,.08)',
          display:        'flex',
          alignItems:     'center',
          justifyContent: (collapsed && !isMobile) ? 'center' : 'space-between',
          minHeight:      '64px',
          gap:            '8px',
        }}>
          {(!collapsed || isMobile) && (
            <div style={{ overflow: 'hidden' }}>
              <div style={{ fontWeight:800, fontSize:'14px', color:'#f59e0b', whiteSpace:'nowrap' }}>
                ⚙️ Admin Panel
              </div>
              <div style={{ fontSize:'11px', color:'#64748b', marginTop:'2px', whiteSpace:'nowrap' }}>
                {user?.name}
              </div>
            </div>
          )}

          {/* Desktop: collapse toggle ‹ › */}
          {!isMobile && (
            <button onClick={() => setCollapsed(c => !c)}
              title={collapsed ? 'Expand' : 'Collapse'}
              style={{
                background:   'rgba(255,255,255,.08)',
                border:       '1px solid rgba(255,255,255,.12)',
                borderRadius: '8px',
                color:        '#94a3b8',
                width:'32px', height:'32px',
                display:'flex', alignItems:'center', justifyContent:'center',
                cursor:'pointer', flexShrink:0, fontSize:'16px', fontWeight:700,
                transition:'background .15s',
              }}>
              {collapsed ? '›' : '‹'}
            </button>
          )}

          {/* Mobile: close ✕ */}
          {isMobile && (
            <button onClick={() => setMobileOpen(false)}
              style={{
                background:'rgba(255,255,255,.08)', border:'1px solid rgba(255,255,255,.12)',
                borderRadius:'8px', color:'#94a3b8',
                width:'32px', height:'32px',
                display:'flex', alignItems:'center', justifyContent:'center',
                cursor:'pointer', fontSize:'16px',
              }}>✕</button>
          )}
        </div>

        {/* Nav Links */}
        <nav style={{ flex:1, padding:'8px' }}>
          {NAV_ITEMS.map(({ path, label, exact }) => {
            const active = isActive(path, exact)
            const icon   = label.split(' ')[0]
            const text   = label.slice(label.indexOf(' ') + 1)
            return (
              <Link key={path} to={path} title={(collapsed && !isMobile) ? text : undefined}
                style={{
                  display:        'flex',
                  alignItems:     'center',
                  gap:            '10px',
                  padding:        (collapsed && !isMobile) ? '11px 0' : '11px 12px',
                  justifyContent: (collapsed && !isMobile) ? 'center' : 'flex-start',
                  borderRadius:   '10px',
                  marginBottom:   '4px',
                  textDecoration: 'none',
                  fontWeight:     600,
                  fontSize:       '13.5px',
                  color:          active ? '#fff' : '#94a3b8',
                  background:     active
                    ? 'linear-gradient(135deg,#4f46e5,#6366f1)'
                    : 'transparent',
                  transition:     'all .15s',
                  whiteSpace:     'nowrap',
                  overflow:       'hidden',
                }}
                onMouseEnter={e => { if(!active) e.currentTarget.style.background='rgba(255,255,255,.06)' }}
                onMouseLeave={e => { if(!active) e.currentTarget.style.background='transparent' }}
              >
                <span style={{ fontSize:'18px', flexShrink:0 }}>{icon}</span>
                {showLabel && <span>{text}</span>}
              </Link>
            )
          })}
        </nav>

        {/* Footer: View Store + Logout */}
        <div style={{ padding:'10px 8px', borderTop:'1px solid rgba(255,255,255,.08)', display:'flex', flexDirection:'column', gap:'6px' }}>
          <Link to="/" title={(collapsed && !isMobile) ? 'View Store' : undefined}
            style={{
              display:'flex', alignItems:'center', justifyContent:(collapsed && !isMobile)?'center':'flex-start',
              gap:'8px', padding:(collapsed && !isMobile)?'10px 0':'9px 12px',
              borderRadius:'10px', background:'rgba(255,255,255,.05)',
              border:'1px solid rgba(255,255,255,.08)', color:'#94a3b8',
              textDecoration:'none', fontSize:'13px', fontWeight:600,
              whiteSpace:'nowrap', overflow:'hidden',
            }}>
            <span style={{ fontSize:'16px' }}>🏠</span>
            {showLabel && <span>View Store</span>}
          </Link>
          <button onClick={handleLogout} title={(collapsed && !isMobile) ? 'Logout' : undefined}
            style={{
              display:'flex', alignItems:'center', justifyContent:(collapsed && !isMobile)?'center':'flex-start',
              gap:'8px', padding:(collapsed && !isMobile)?'10px 0':'9px 12px',
              borderRadius:'10px', background:'rgba(239,68,68,.1)',
              border:'1px solid rgba(239,68,68,.2)', color:'#fca5a5',
              cursor:'pointer', fontSize:'13px', fontWeight:600,
              whiteSpace:'nowrap', overflow:'hidden', width:'100%',
            }}>
            <span style={{ fontSize:'16px' }}>🚪</span>
            {showLabel && <span>Logout</span>}
          </button>
        </div>
      </aside>

      {/* ══ MAIN CONTENT ══ */}
      <div style={{
        marginLeft: `${mainLeft}px`,
        minHeight:  '100vh',
        transition: 'margin-left .25s ease',
        display:    'flex',
        flexDirection: 'column',
      }}>

        {/* Top Bar */}
        <div style={{
          position:'sticky', top:0, zIndex:100,
          background:'#fff', borderBottom:'1px solid #e2e8f0',
          padding:'0 16px', height:'56px',
          display:'flex', alignItems:'center', justifyContent:'space-between',
          boxShadow:'0 1px 4px rgba(0,0,0,.06)',
        }}>
          <div style={{ display:'flex', alignItems:'center', gap:'12px' }}>
            {/* Mobile hamburger */}
            {isMobile && (
              <button onClick={() => setMobileOpen(true)}
                style={{
                  background:'#f1f5f9', border:'1px solid #e2e8f0',
                  borderRadius:'8px', width:'38px', height:'38px',
                  display:'flex', alignItems:'center', justifyContent:'center',
                  cursor:'pointer', fontSize:'18px', color:'#475569',
                }}>☰</button>
            )}
            <span style={{ fontSize:'14px', fontWeight:700, color:'#1e293b' }}>
              {NAV_ITEMS.find(n => isActive(n.path, n.exact))?.label || 'Admin'}
            </span>
          </div>
          <div style={{
            background:'#fef3c7', border:'1px solid #fcd34d',
            borderRadius:'20px', padding:'4px 12px',
            fontSize:'12px', fontWeight:700, color:'#92400e',
          }}>👑 {user?.name}</div>
        </div>

        {/* Page Content */}
        <div style={{ padding:'20px 16px', flex:1 }} className="p-md-4">
          <Outlet />
        </div>
      </div>

    </div>
  )
}