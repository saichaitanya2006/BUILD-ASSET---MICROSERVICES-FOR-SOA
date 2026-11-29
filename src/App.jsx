import { useEffect, useState } from 'react'
import axios from 'axios'
import {
  getRentals,
  getRentalsByContractor,
  createRental
} from './services/api'
import {
  getNotifications,
  markNotificationAsRead,
  deleteNotification
} from './services/notificationApi'

import {
  LayoutDashboard, Truck, CalendarDays, Bell, Settings, Search,
  Menu, X, HardHat, CheckCircle, Clock, LogOut, Activity,
  ChevronRight, ClipboardList, MapPin, Check, XCircle,
  AlertCircle, Eye, EyeOff, UserRound, CreditCard
} from 'lucide-react'

import './App.css'

const CONTRACTOR_ID = 1
const PAYMENT_URL = 'http://localhost:8086/api/payments'
const RENTAL_URL = 'http://localhost:8085/api/rentals'
const NOTIFICATION_URL = 'http://localhost:8087/api/notifications'

const equipmentData = [
  { id: 1, name: 'JCB 3DX', category: 'Excavator', price: 4500, image: 'https://images.unsplash.com/photo-1580901368919-773bb3b4b7b1?auto=format&fit=crop&w=900&q=85', location: 'Vijayawada', status: 'AVAILABLE' },
  { id: 2, name: 'Hydraulic Crane', category: 'Crane', price: 8500, image: 'https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=900&q=85', location: 'Guntur', status: 'AVAILABLE' },
  { id: 3, name: 'Bulldozer', category: 'Earth Moving', price: 6500, image: 'https://images.unsplash.com/photo-1517089596392-fb9a2a0f0f7b?auto=format&fit=crop&w=900&q=85', location: 'Tenali', status: 'AVAILABLE' },
  { id: 4, name: 'Concrete Mixer', category: 'Concrete', price: 2500, image: 'https://images.unsplash.com/photo-1531834685032-c34bf0d84c77?auto=format&fit=crop&w=900&q=85', location: 'Vijayawada', status: 'AVAILABLE' },
  { id: 5, name: 'Road Roller', category: 'Road Equipment', price: 5000, image: 'https://images.unsplash.com/photo-1541888946425-d81bb19240f5?auto=format&fit=crop&w=900&q=85', location: 'Amaravati', status: 'AVAILABLE' },
  { id: 6, name: 'Mini Excavator', category: 'Excavator', price: 3500, image: 'https://images.unsplash.com/photo-1503387762-592deb58ef4e?auto=format&fit=crop&w=900&q=85', location: 'Guntur', status: 'AVAILABLE' }
]

const statusColor = (status) => {
  if (status === 'APPROVED' || status === 'COMPLETED' || status === 'SUCCESS') return 'green'
  if (status === 'REJECTED' || status === 'FAILED') return 'red'
  return 'orange'
}

const getRentalId = (r) => r.rentalId ?? r.id
const getRentalStatus = (r) => r.rentalStatus || r.status || 'BOOKED'
const getCustomerId = (r) => r.contractorId ?? r.contractor?.id ?? r.customerId ?? ''
const getRentalPrice = (r) => r.dailyRate ?? r.price ?? 0

const getRentalName = (r) =>
  r.equipmentName ||
  r.name ||
  equipmentData.find(e => Number(e.id) === Number(r.equipmentId))?.name ||
  `Equipment #${r.equipmentId || r.id}`

const getCustomerName = (r) =>
  r.contractorName ||
  r.customerName ||
  r.contractor?.name ||
  r.customer?.name ||
  r.contractor?.email ||
  r.customer?.email ||
  `Customer #${getCustomerId(r)}`

const getRentalDates = (r) =>
  `${r.startDate || 'N/A'} → ${r.endDate || 'N/A'}`

const isPaymentSuccessful = (p) =>
  String(p.paymentStatus || '').toUpperCase() === 'SUCCESS'

const isNotificationRead = (n) =>
  n.readStatus === true ||
  n.isRead === true ||
  String(n.status || '').toUpperCase() === 'READ'

/* LOGIN */

function LoginPage({ onLogin }) {
  const [role, setRole] = useState('CUSTOMER')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = (e) => {
    e.preventDefault()

    if (!email.trim() || !password.trim()) {
      setError('Please enter your email and password.')
      return
    }

    onLogin(role, email.trim())
  }

  return (
    <div className="login-page">
      <div className="login-left">
        <div className="login-brand">
          <div className="login-brand-icon"><HardHat size={27} /></div>
          <div>
            <h2>BuildAsset</h2>
            <span>CONSTRUCTION RENTALS</span>
          </div>
        </div>

        <div className="login-hero">
          <span className="login-tag">BUILD YOUR PROJECT</span>
          <h1>Power your projects with the right equipment.</h1>
          <p>Discover, manage and rent construction equipment with the BuildAsset rental platform.</p>

          <div className="login-illustration">
            <HardHat size={85} />
            <Truck size={115} />
          </div>
        </div>

        <div className="login-left-footer">
          © 2026 BuildAsset · Construction Equipment Rental
        </div>
      </div>

      <div className="login-right">
        <div className="login-card">
          <div className="login-welcome">
            <h1>Welcome back!</h1>
            <p>Sign in to continue to your BuildAsset account.</p>
          </div>

          <label className="role-label">LOGIN AS</label>

          <div className="login-role-selector">
            <button
              type="button"
              className={`login-role-option ${role === 'CUSTOMER' ? 'selected' : ''}`}
              onClick={() => setRole('CUSTOMER')}
            >
              <UserRound size={23} />
              <div><strong>Customer</strong><small>Rent equipment</small></div>
            </button>

            <button
              type="button"
              className={`login-role-option ${role === 'OWNER' ? 'selected' : ''}`}
              onClick={() => setRole('OWNER')}
            >
              <HardHat size={23} />
              <div><strong>Equipment Owner</strong><small>Manage rentals</small></div>
            </button>
          </div>

          <form onSubmit={handleSubmit}>
            <label className="login-label">Email Address</label>
            <div className="login-input-wrapper">
              <UserRound size={18} />
              <input
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={e => setEmail(e.target.value)}
              />
            </div>

            <label className="login-label">Password</label>
            <div className="login-input-wrapper">
              <input
                type={showPassword ? 'text' : 'password'}
                placeholder="Enter your password"
                value={password}
                onChange={e => setPassword(e.target.value)}
              />

              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>

            {error && (
              <div className="login-error">
                <AlertCircle size={17} />{error}
              </div>
            )}

            <button type="submit" className="login-submit">
              Sign In <ChevronRight size={19} />
            </button>
          </form>

          <div className="login-security">
            <CheckCircle size={16} /> BuildAsset Rental Management
          </div>
        </div>
      </div>
    </div>
  )
}

/* MAIN APPLICATION */

function App() {
  const [loggedIn, setLoggedIn] = useState(false)
  const [userEmail, setUserEmail] = useState('')
  const [role, setRole] = useState('CUSTOMER')

  const [page, setPage] = useState('Dashboard')
  const [sidebarOpen, setSidebarOpen] = useState(false)

  const [rentals, setRentals] = useState([])
  const [notifications, setNotifications] = useState([])
  const [payments, setPayments] = useState([])
  const [paymentMethod, setPaymentMethod] = useState('UPI')

  const [loading, setLoading] = useState(false)
  const [search, setSearch] = useState('')
  const [selectedEquipment, setSelectedEquipment] = useState(null)
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const [message, setMessage] = useState('')
  const [activeFilter, setActiveFilter] = useState('ALL')
  const [rentalError, setRentalError] = useState('')

  const handleLogin = (selectedRole, email) => {
    setRole(selectedRole)
    setUserEmail(email)
    setLoggedIn(true)
    setPage('Dashboard')
    setMessage('')
    setRentalError('')
  }

  const handleLogout = () => {
    setLoggedIn(false)
    setUserEmail('')
    setPage('Dashboard')
    setMessage('')
    setRentals([])
    setNotifications([])
    setPayments([])
    setRentalError('')
  }

  /* LOAD RENTALS */

  const loadRentals = async () => {
    try {
      setRentalError('')

      const data = role === 'OWNER'
        ? await getRentals()
        : await getRentalsByContractor(CONTRACTOR_ID)

      if (!Array.isArray(data)) {
        console.warn('Rental API returned a non-array response:', data)
        setRentals([])
        setRentalError('Rental API returned an unexpected response.')
        return
      }

      setRentals(data)
    } catch (error) {
      console.error(
        'Rental loading error:',
        error.response?.data || error.message
      )

      setRentals([])
      setRentalError(
        error.response?.data?.message ||
        'Unable to load rentals. Check Rental Service (8085).'
      )
    }
  }

  /* LOAD NOTIFICATIONS */

  const loadNotifications = async () => {
    try {
      let data

      if (role === 'OWNER') {
        const response = await axios.get(NOTIFICATION_URL)
        data = response.data
      } else {
        data = await getNotifications(CONTRACTOR_ID)
      }

      setNotifications(Array.isArray(data) ? data : [])
    } catch (error) {
      console.error(
        'Notification loading error:',
        error.response?.data || error.message
      )
      setNotifications([])
    }
  }

  /* LOAD PAYMENTS */

  const loadPayments = async () => {
    try {
      const response = await axios.get(PAYMENT_URL)
      setPayments(Array.isArray(response.data) ? response.data : [])
    } catch (error) {
      console.error(
        'Payment loading error:',
        error.response?.data || error.message
      )
      setPayments([])
    }
  }

  /* REFRESH */

  const refreshData = async () => {
    setLoading(true)

    try {
      await Promise.allSettled([
        loadRentals(),
        loadNotifications(),
        loadPayments()
      ])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (loggedIn) {
      refreshData()
    }
  }, [loggedIn, role])

  /* BOOKING */

  const handleBooking = async (equipment) => {
    setMessage('')
    setRentalError('')

    if (!startDate || !endDate) {
      setMessage('Please select both rental dates.')
      return
    }

    if (endDate < startDate) {
      setMessage('End date cannot be before start date.')
      return
    }

    const start = new Date(`${startDate}T00:00:00`)
    const end = new Date(`${endDate}T00:00:00`)

    const durationDays = Math.round(
      (end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)
    )

    if (durationDays <= 0) {
      setMessage('Select an end date at least one day after the start date.')
      return
    }

    const rentalData = {
      contractorId: CONTRACTOR_ID,
      equipmentId: equipment.id,
      startDate,
      endDate,
      dailyRate: Number(equipment.price),
      durationDays,
      totalAmount: Number(equipment.price) * durationDays,
      status: 'BOOKED'
    }

    console.log('Booking payload:', rentalData)

    try {
      const result = await createRental(rentalData)

      console.log('Booking response:', result)

      setMessage('Rental request submitted successfully!')
      setSelectedEquipment(null)
      setStartDate('')
      setEndDate('')
      setPage('My Rentals')

      await refreshData()
    } catch (error) {
      console.error(
        'Booking error:',
        error.response?.data || error.message
      )

      const errorMessage =
        error.response?.data?.message ||
        error.response?.data?.error ||
        (typeof error.response?.data === 'string'
          ? error.response.data
          : null) ||
        'Rental request failed. Check Rental Service.'

      setMessage(errorMessage)
    }
  }

  /* APPROVE / REJECT */

  const updateRentalStatus = async (rentalId, status) => {
    try {
      await axios.put(
        `${RENTAL_URL}/${rentalId}/status`,
        null,
        { params: { status } }
      )

      setMessage(`Rental ${status.toLowerCase()} successfully!`)
      await refreshData()
    } catch (error) {
      console.error(
        'Status update error:',
        error.response?.data || error.message
      )
      setMessage('Unable to update rental status.')
    }
  }

  /* PAYMENT */

  const handlePayment = async (rental) => {
    const rentalId = getRentalId(rental)
    const contractorId = getCustomerId(rental)

    const alreadyPaid = payments.some(
      p => Number(p.rentalId) === Number(rentalId) && isPaymentSuccessful(p)
    )

    if (alreadyPaid) {
      setMessage(`Rental #${rentalId} already has a successful payment.`)
      return
    }

    try {
      const response = await axios.post(PAYMENT_URL, {
        rentalId,
        contractorId,
        paymentMethod
      })

      if (isPaymentSuccessful(response.data)) {
        setMessage(`Payment successful for rental #${rentalId}!`)
        await refreshData()
      } else {
        setMessage('Payment was not confirmed.')
      }
    } catch (error) {
      console.error(
        'Payment error:',
        error.response?.data || error.message
      )

      setMessage(
        error.response?.data?.message ||
        'Payment failed. Check Payment Service.'
      )
    }
  }

  /* NOTIFICATION ACTIONS */

  const handleRead = async (id) => {
    try {
      await markNotificationAsRead(id)
      await loadNotifications()
    } catch (error) {
      console.error(
        'Mark notification read error:',
        error.response?.data || error.message
      )
      setMessage('Unable to mark notification as read. Check Notification Service CORS and endpoint.')
    }
  }

  const handleDeleteNotification = async (id) => {
    try {
      await deleteNotification(id)
      await loadNotifications()
    } catch (error) {
      console.error(
        'Delete notification error:',
        error.response?.data || error.message
      )
      setMessage('Unable to delete notification.')
    }
  }

  /* DATA */

  const filteredEquipment = equipmentData.filter(item =>
    item.name.toLowerCase().includes(search.toLowerCase()) ||
    item.category.toLowerCase().includes(search.toLowerCase())
  )

  const unreadCount = notifications.filter(n => !isNotificationRead(n)).length
  const totalRentals = rentals.length

  const approvedRentals = rentals.filter(
    r => getRentalStatus(r) === 'APPROVED'
  ).length

  const pendingRentals = rentals.filter(
    r => getRentalStatus(r) === 'BOOKED'
  ).length

  const customerMenu = [
    { name: 'Dashboard', icon: LayoutDashboard },
    { name: 'Equipment', icon: Truck },
    { name: 'My Rentals', icon: CalendarDays },
    { name: 'Payments', icon: CreditCard },
    { name: 'Notifications', icon: Bell }
  ]

  const ownerMenu = [
    { name: 'Dashboard', icon: LayoutDashboard },
    { name: 'Rental Requests', icon: ClipboardList },
    { name: 'Equipment', icon: Truck },
    { name: 'Payments', icon: CreditCard },
    { name: 'Notifications', icon: Bell }
  ]

  const menuItems = role === 'CUSTOMER' ? customerMenu : ownerMenu

  const visibleRentals = rentals.filter(r => {
    const status = getRentalStatus(r)
    return activeFilter === 'ALL' || status === activeFilter
  })

  /* DASHBOARD */

  const renderDashboard = () => (
    <div className="dashboard-content">
      <div className="welcome-banner">
        <div className="banner-content">
          <span className="banner-label">BUILDASSET MANAGEMENT</span>
          <h1>Build smarter. Work stronger.</h1>
          <p>Manage your construction equipment rentals in one place.</p>
          <button className="banner-button" onClick={() => setPage('Equipment')}>
            Explore Equipment <ChevronRight size={18} />
          </button>
        </div>
        <div className="banner-emoji">🏗️</div>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon yellow"><ClipboardList /></div>
          <div><span>Total Rentals</span><h2>{totalRentals}</h2></div>
        </div>

        <div className="stat-card">
          <div className="stat-icon green"><CheckCircle /></div>
          <div><span>Approved</span><h2>{approvedRentals}</h2></div>
        </div>

        <div className="stat-card">
          <div className="stat-icon orange"><Clock /></div>
          <div><span>Pending</span><h2>{pendingRentals}</h2></div>
        </div>

        <div className="stat-card">
          <div className="stat-icon dark"><Bell /></div>
          <div><span>Notifications</span><h2>{unreadCount}</h2></div>
        </div>
      </div>

      <div className="section-heading">
        <div>
          <h2>Available Equipment</h2>
          <p>Find the right equipment for your construction project.</p>
        </div>
        <button className="view-all" onClick={() => setPage('Equipment')}>
          View All <ChevronRight size={17} />
        </button>
      </div>

      <div className="equipment-grid">
        {equipmentData.slice(0, 4).map(item => (
          <div className="equipment-card" key={item.id}>
            <div className="equipment-image">
              <img src={item.image} alt={item.name} />
              <span className="available-badge">Available</span>
            </div>
            <div className="equipment-info">
              <span className="equipment-category">{item.category}</span>
              <h3>{item.name}</h3>
              <div className="equipment-location">
                <MapPin size={14} /> {item.location}
              </div>
              <div className="equipment-footer">
                <div className="price">
                  ₹{item.price.toLocaleString('en-IN')}<small>/day</small>
                </div>
                <button className="yellow-button" onClick={() => {
                  setSelectedEquipment(item)
                  setPage('Equipment')
                }}>Rent Now</button>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="section-heading">
        <div>
          <h2>{role === 'OWNER' ? 'Recent Rental Requests' : 'Recent Rentals'}</h2>
          <p>{role === 'OWNER' ? 'Review customer rental requests.' : 'Track your latest rental activity.'}</p>
        </div>
        <button className="view-all" onClick={() => setPage(role === 'OWNER' ? 'Rental Requests' : 'My Rentals')}>
          View All <ChevronRight size={17} />
        </button>
      </div>

      {rentalError && (
        <div className="message-banner">
          <AlertCircle size={18} />
          {rentalError}
        </div>
      )}

      {rentals.length === 0 ? (
        <div className="empty-state">
          <ClipboardList size={40} />
          <h3>{rentalError ? 'Unable to load rentals' : 'No rentals yet'}</h3>
          <p>
            {rentalError
              ? 'Check that Rental Service is running on port 8085.'
              : role === 'OWNER'
                ? 'Customer requests will appear here.'
                : 'Your rental activity will appear here.'}
          </p>
          <button className="refresh-button" onClick={refreshData}>
            <Activity size={16} /> Retry
          </button>
        </div>
      ) : (
        <div className="rental-table-wrapper">
          <table className="rental-table">
            <thead>
              <tr>
                {role === 'OWNER' && <th>Customer</th>}
                <th>Equipment</th>
                <th>Rental ID</th>
                <th>Dates</th>
                <th>Price/Day</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {rentals.slice(0, 5).map((r, index) => (
                <tr key={getRentalId(r) || index}>
                  {role === 'OWNER' && <td>{getCustomerName(r)}</td>}
                  <td>{getRentalName(r)}</td>
                  <td>#{getRentalId(r)}</td>
                  <td>{getRentalDates(r)}</td>
                  <td>₹{Number(getRentalPrice(r)).toLocaleString('en-IN')}</td>
                  <td>
                    <span className={`status-badge ${statusColor(getRentalStatus(r))}`}>
                      {getRentalStatus(r)}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )

  /* EQUIPMENT */

  const renderEquipment = () => (
    <div className="dashboard-content">
      <div className="section-heading">
        <div>
          <h2>Equipment Catalogue</h2>
          <p>Browse equipment available for your projects.</p>
        </div>
      </div>

      <div className="search-bar">
        <Search size={20} />
        <input
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Search equipment..."
        />
      </div>

      <div className="equipment-grid">
        {filteredEquipment.map(item => (
          <div className="equipment-card" key={item.id}>
            <div className="equipment-image">
              <img src={item.image} alt={item.name} />
              <span className="available-badge">Available</span>
            </div>
            <div className="equipment-info">
              <span className="equipment-category">{item.category}</span>
              <h3>{item.name}</h3>
              <div className="equipment-location">
                <MapPin size={14} /> {item.location}
              </div>
              <div className="equipment-footer">
                <div className="price">
                  ₹{item.price.toLocaleString('en-IN')}<small>/day</small>
                </div>
                <button className="yellow-button" onClick={() => {
                  setSelectedEquipment(item)
                  setMessage('')
                }}>
                  Rent Now
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {selectedEquipment && (
        <div className="modal-overlay">
          <div className="booking-modal">
            <button className="modal-close" onClick={() => {
              setSelectedEquipment(null)
              setMessage('')
              setStartDate('')
              setEndDate('')
            }}><X /></button>

            <div className="modal-equipment">
              <img src={selectedEquipment.image} alt={selectedEquipment.name} />
              <div>
                <h2>{selectedEquipment.name}</h2>
                <p>{selectedEquipment.category}</p>
              </div>
            </div>

            <h3>Book Equipment</h3>

            <label>Start Date</label>
            <input
              type="date"
              value={startDate}
              onChange={e => setStartDate(e.target.value)}
              min={new Date().toISOString().split('T')[0]}
            />

            <label>End Date</label>
            <input
              type="date"
              value={endDate}
              onChange={e => setEndDate(e.target.value)}
              min={startDate || new Date().toISOString().split('T')[0]}
            />

            <div className="booking-price">
              Daily Rate: ₹{selectedEquipment.price.toLocaleString('en-IN')}
            </div>

            {message && <div className="login-error">{message}</div>}

            <button
              className="yellow-button full-button"
              onClick={() => handleBooking(selectedEquipment)}
            >
              Submit Rental Request
            </button>
          </div>
        </div>
      )}
    </div>
  )

  /* RENTALS */

  const renderRentals = () => (
    <div className="dashboard-content">
      <div className="section-heading">
        <div>
          <h2>{role === 'OWNER' ? 'Rental Requests' : 'My Rentals'}</h2>
          <p>{role === 'OWNER' ? 'View and approve or reject customer requests.' : 'Track the status of your rental requests.'}</p>
        </div>
        <button className="refresh-button" onClick={refreshData}>
          <Activity size={16} /> Refresh
        </button>
      </div>

      {rentalError && (
        <div className="message-banner">
          <AlertCircle size={18} />{rentalError}
        </div>
      )}

      <div className="filter-buttons">
        {['ALL', 'BOOKED', 'APPROVED', 'REJECTED'].map(f => (
          <button
            key={f}
            className={activeFilter === f ? 'filter-active' : ''}
            onClick={() => setActiveFilter(f)}
          >
            {f}
          </button>
        ))}
      </div>

      {visibleRentals.length === 0 ? (
        <div className="empty-state">
          <ClipboardList size={40} />
          <h3>{rentalError ? 'Unable to load rental requests' : 'No rental requests found'}</h3>
          <p>{rentalError ? 'Check Rental Service on port 8085.' : role === 'OWNER' ? 'Customer requests will appear here.' : 'Your requests will appear here.'}</p>
          <button className="refresh-button" onClick={refreshData}>
            <Activity size={16} /> Retry
          </button>
        </div>
      ) : (
        <div className="rental-table-wrapper">
          <table className="rental-table">
            <thead>
              <tr>
                <th>Rental ID</th>
                {role === 'OWNER' && <th>Customer</th>}
                {role === 'OWNER' && <th>Contractor ID</th>}
                <th>Equipment</th>
                <th>Dates</th>
                <th>Price/Day</th>
                <th>Status</th>
                {role === 'OWNER' && <th>Action</th>}
              </tr>
            </thead>

            <tbody>
              {visibleRentals.map((r, index) => (
                <tr key={getRentalId(r) || index}>
                  <td>#{getRentalId(r)}</td>
                  {role === 'OWNER' && <td>{getCustomerName(r)}</td>}
                  {role === 'OWNER' && <td>{getCustomerId(r)}</td>}
                  <td>{getRentalName(r)}</td>
                  <td>{getRentalDates(r)}</td>
                  <td>₹{Number(getRentalPrice(r)).toLocaleString('en-IN')}</td>
                  <td>
                    <span className={`status-badge ${statusColor(getRentalStatus(r))}`}>
                      {getRentalStatus(r)}
                    </span>
                  </td>

                  {role === 'OWNER' && (
                    <td>
                      {getRentalStatus(r) === 'BOOKED' ? (
                        <div className="action-buttons">
                          <button
                            className="approve-button"
                            onClick={() => updateRentalStatus(getRentalId(r), 'APPROVED')}
                          >
                            <Check size={15} /> Approve
                          </button>
                          <button
                            className="reject-button"
                            onClick={() => updateRentalStatus(getRentalId(r), 'REJECTED')}
                          >
                            <X size={15} /> Reject
                          </button>
                        </div>
                      ) : <span>Updated</span>}
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )

  /* PAYMENTS */

  const renderPayments = () => {
    const visiblePayments = role === 'CUSTOMER'
      ? payments.filter(p => Number(p.contractorId) === CONTRACTOR_ID)
      : payments

    const successfulPaymentRentalIds = visiblePayments
      .filter(isPaymentSuccessful)
      .map(p => Number(p.rentalId))

    const approvedRentalsForPayment = rentals.filter(
      r => getRentalStatus(r) === 'APPROVED'
    )

    const unpaidApprovedRentals = approvedRentalsForPayment.filter(
      r => !successfulPaymentRentalIds.includes(Number(getRentalId(r)))
    )

    const successfulPayments = visiblePayments.filter(isPaymentSuccessful)

    const totalPaid = successfulPayments.reduce(
      (sum, p) => sum + Number(p.amount || 0), 0
    )

    return (
      <div className="dashboard-content">
        <div className="section-heading">
          <div>
            <h2>Payments</h2>
            <p>Pay for approved rentals and view payment history.</p>
          </div>
          <button className="refresh-button" onClick={refreshData}>
            <Activity size={16} /> Refresh
          </button>
        </div>

        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon yellow"><CreditCard /></div>
            <div>
              <span>Successful Payments</span>
              <h2>{successfulPayments.length}</h2>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon green"><CheckCircle /></div>
            <div>
              <span>Total Paid</span>
              <h2>₹{totalPaid.toLocaleString('en-IN')}</h2>
            </div>
          </div>
        </div>

        <div className="section-heading">
          <div>
            <h2>Approved Rentals — Pay Now</h2>
            <p>Only approved and unpaid rentals are listed.</p>
          </div>
        </div>

        {unpaidApprovedRentals.length === 0 ? (
          <div className="empty-state">
            <CreditCard size={40} />
            <h3>No unpaid approved rentals</h3>
            <p>Approved rentals awaiting payment will appear here.</p>
          </div>
        ) : (
          <div className="rental-table-wrapper">
            <table className="rental-table">
              <thead>
                <tr>
                  <th>Rental ID</th>
                  {role === 'OWNER' && <th>Contractor</th>}
                  <th>Equipment</th>
                  <th>Dates</th>
                  <th>Total Amount</th>
                  <th>Payment Method</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {unpaidApprovedRentals.map(r => (
                  <tr key={getRentalId(r)}>
                    <td>#{getRentalId(r)}</td>
                    {role === 'OWNER' && <td>{getCustomerName(r)}</td>}
                    <td>{getRentalName(r)}</td>
                    <td>{getRentalDates(r)}</td>
                    <td>
                      ₹{Number(
                        r.totalAmount ??
                        (Number(r.dailyRate || 0) * Number(r.durationDays || 0))
                      ).toLocaleString('en-IN')}
                    </td>
                    <td>
                      <select
                        value={paymentMethod}
                        onChange={e => setPaymentMethod(e.target.value)}
                      >
                        <option value="UPI">UPI (Demo)</option>
                        <option value="CARD">Card (Demo)</option>
                        <option value="CASH">Cash</option>
                      </select>
                    </td>
                    <td>
                      <button
                        className="yellow-button"
                        onClick={() => handlePayment(r)}
                      >
                        <CreditCard size={15} /> Pay Now
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="section-heading">
          <div>
            <h2>Payment History</h2>
            <p>Recorded payment transactions.</p>
          </div>
        </div>

        {visiblePayments.length === 0 ? (
          <div className="empty-state">
            <CreditCard size={40} />
            <h3>No payment history</h3>
            <p>Your payments will appear here.</p>
          </div>
        ) : (
          <div className="rental-table-wrapper">
            <table className="rental-table">
              <thead>
                <tr>
                  <th>Payment ID</th>
                  <th>Rental ID</th>
                  {role === 'OWNER' && <th>Contractor ID</th>}
                  <th>Amount</th>
                  <th>Method</th>
                  <th>Status</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {visiblePayments.map(p => (
                  <tr key={p.id}>
                    <td>#{p.id}</td>
                    <td>#{p.rentalId}</td>
                    {role === 'OWNER' && <td>{p.contractorId}</td>}
                    <td>₹{Number(p.amount || 0).toLocaleString('en-IN')}</td>
                    <td>{p.paymentMethod}</td>
                    <td>
                      <span className={`status-badge ${statusColor(String(p.paymentStatus || '').toUpperCase())}`}>
                        {p.paymentStatus}
                      </span>
                    </td>
                    <td>
                      {p.paymentDate
                        ? new Date(p.paymentDate).toLocaleString()
                        : 'N/A'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="message-banner">
          <AlertCircle size={18} />
          Demo payments are simulated and do not transfer real money.
        </div>
      </div>
    )
  }

  /* NOTIFICATIONS */

  const renderNotifications = () => (
    <div className="dashboard-content">
      <div className="section-heading">
        <div>
          <h2>Notifications</h2>
          <p>Stay updated on rental requests and activities.</p>
        </div>
        <button className="refresh-button" onClick={loadNotifications}>
          <Activity size={16} /> Refresh
        </button>
      </div>

      {notifications.length === 0 ? (
        <div className="empty-state">
          <Bell size={40} />
          <h3>No notifications</h3>
          <p>Notifications will appear here when there are updates.</p>
        </div>
      ) : (
        <div className="notification-list">
          {notifications.map(n => {
            const read = isNotificationRead(n)
            const type = String(n.notificationType || n.type || '').toUpperCase()

            return (
              <div
                className={`notification-card ${read ? 'read' : 'unread'}`}
                key={n.id}
              >
                <div className="notification-icon">
                  {type.includes('APPROVED') ? <CheckCircle /> :
                    type.includes('REJECTED') ? <XCircle /> :
                      type.includes('PAYMENT') ? <CreditCard /> : <Bell />}
                </div>

                <div className="notification-body">
                  <p>{n.message}</p>
                  <small>
                    {n.createdAt ? new Date(n.createdAt).toLocaleString() : ''}
                  </small>

                  <div className="notification-actions">
                    {!read && (
                      <button onClick={() => handleRead(n.id)}>
                        Mark as read
                      </button>
                    )}
                    <button
                      className="delete-notification"
                      onClick={() => handleDeleteNotification(n.id)}
                    >
                      Delete
                    </button>
                  </div>
                </div>

                {!read && <span className="unread-dot" />}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )

  /* NAVIGATION */

  const renderPage = () => {
    if (page === 'Dashboard') return renderDashboard()
    if (page === 'Equipment') return renderEquipment()
    if (page === 'My Rentals' || page === 'Rental Requests') return renderRentals()
    if (page === 'Payments') return renderPayments()
    if (page === 'Notifications') return renderNotifications()
    return renderDashboard()
  }

  if (!loggedIn) return <LoginPage onLogin={handleLogin} />

  /* MAIN UI */

  return (
    <div className="app-shell">
      {sidebarOpen && <div className="sidebar-backdrop" />}

      <aside className={`sidebar ${sidebarOpen ? 'sidebar-open' : ''}`}>
        <div className="brand">
          <div className="brand-icon"><HardHat size={25} /></div>
          <div><h2>BuildAsset</h2><span>CONSTRUCTION RENTALS</span></div>
          <button className="sidebar-close" onClick={() => setSidebarOpen(false)}>
            <X />
          </button>
        </div>

        <div className="sidebar-label">MENU</div>

        <nav className="sidebar-nav">
          {menuItems.map(item => {
            const Icon = item.icon

            return (
              <button
                key={item.name}
                className={`nav-item ${page === item.name ? 'nav-active' : ''}`}
                onClick={() => {
                  setPage(item.name)
                  setSidebarOpen(false)
                }}
              >
                <Icon size={19} />
                <span>{item.name}</span>
                {item.name === 'Notifications' && unreadCount > 0 &&
                  <span className="nav-badge">{unreadCount}</span>}
              </button>
            )
          })}
        </nav>

        <div className="sidebar-label">ACCOUNT</div>

        <button className="nav-item">
          <Settings size={19} /><span>Settings</span>
        </button>

        <button className="nav-item logout-item" onClick={handleLogout}>
          <LogOut size={19} /><span>Logout</span>
        </button>

        <div className="sidebar-bottom">
          <div className="profile-card">
            <div className="profile-avatar">{role === 'OWNER' ? 'O' : 'C'}</div>
            <div className="profile-info">
              <strong>{userEmail}</strong>
              <small>{role}</small>
            </div>
          </div>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <button className="menu-button" onClick={() => setSidebarOpen(true)}>
            <Menu />
          </button>

          <div className="breadcrumb">
            <span>BuildAsset</span>
            <ChevronRight size={16} />
            <strong>{page}</strong>
          </div>

          <div className="topbar-right">
            <div className="role-switch">
              <button
                className={role === 'CUSTOMER' ? 'role-active' : ''}
                onClick={() => {
                  setRole('CUSTOMER')
                  setPage('Dashboard')
                }}
              >
                Customer
              </button>
              <button
                className={role === 'OWNER' ? 'role-active' : ''}
                onClick={() => {
                  setRole('OWNER')
                  setPage('Dashboard')
                }}
              >
                Owner
              </button>
            </div>

            <button className="notification-top" onClick={() => setPage('Notifications')}>
              <Bell size={21} />
              {unreadCount > 0 && <span className="notification-count">{unreadCount}</span>}
            </button>
          </div>
        </header>

        <div className="page-container">
          <div className="page-title">
            <div>
              <h1>{page}</h1>
              <p>Welcome, {userEmail}</p>
            </div>
            <button className="refresh-button" onClick={refreshData}>
              <Activity size={17} /> Refresh
            </button>
          </div>

          {message && (
            <div className="message-banner">
              <AlertCircle size={18} />
              {message}
              <button onClick={() => setMessage('')}>
                <X size={17} />
              </button>
            </div>
          )}

          {loading && <div className="loading-text">Loading data...</div>}

          {renderPage()}
        </div>

        <footer className="footer">
          <span>© 2026 BuildAsset</span>
          <span>Construction Equipment Rental Platform</span>
        </footer>
      </main>
    </div>
  )
}

export default App