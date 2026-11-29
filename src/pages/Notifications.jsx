import { useEffect, useState } from 'react'
import {
  getNotifications,
  markNotificationAsRead,
  deleteNotification
} from '../services/notificationApi'

const CONTRACTOR_ID = 1

export default function Notifications() {
  const [notifications, setNotifications] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const loadNotifications = async () => {
    try {
      setLoading(true)
      const data = await getNotifications(CONTRACTOR_ID)
      setNotifications(data)
      setError('')
    } catch (err) {
      console.error(err)
      setError('Unable to load notifications.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadNotifications()
  }, [])

  const handleRead = async (id) => {
    try {
      await markNotificationAsRead(id)
      await loadNotifications()
    } catch (err) {
      console.error(err)
      alert('Failed to mark notification as read')
    }
  }

  const handleDelete = async (id) => {
    try {
      await deleteNotification(id)
      await loadNotifications()
    } catch (err) {
      console.error(err)
      alert('Failed to delete notification')
    }
  }

  if (loading) {
    return <div style={{ padding: 20 }}>Loading notifications...</div>
  }

  return (
    <div style={{
      padding: 24,
      maxWidth: 900,
      margin: 'auto',
      fontFamily: 'Arial, sans-serif'
    }}>
      <h2>Notifications</h2>

      <button onClick={loadNotifications}>
        Refresh
      </button>

      {error && <p style={{ color: 'red' }}>{error}</p>}

      {!error && notifications.length === 0 && (
        <p>No notifications yet.</p>
      )}

      {notifications.map((notification) => (
        <div
          key={notification.id}
          style={{
            border: '1px solid #ddd',
            padding: 18,
            marginBottom: 12,
            borderRadius: 10,
            background: notification.readStatus
              ? '#ffffff'
              : '#eaf4ff'
          }}
        >
          <h4>{notification.type || 'Notification'}</h4>

          <p>{notification.message}</p>

          <p>Rental ID: {notification.rentalId ?? 'N/A'}</p>

          <p>
            {notification.createdAt
              ? new Date(notification.createdAt).toLocaleString()
              : ''}
          </p>

          <p>
            Status: {notification.readStatus ? 'Read' : 'Unread'}
          </p>

          {!notification.readStatus && (
            <button onClick={() => handleRead(notification.id)}>
              Mark as Read
            </button>
          )}

          <button onClick={() => handleDelete(notification.id)}>
            Delete
          </button>
        </div>
      ))}
    </div>
  )
}