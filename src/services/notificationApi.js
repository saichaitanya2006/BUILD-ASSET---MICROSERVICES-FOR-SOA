
import axios from 'axios'

const NOTIFICATION_API = axios.create({
  baseURL: 'http://localhost:8087/api/notifications',
  headers: {
    'Content-Type': 'application/json'
  }
})

export const getNotifications = async (contractorId) => {
  const response = await NOTIFICATION_API.get(`/${contractorId}`)
  return response.data
}

export const markNotificationAsRead = async (notificationId) => {
  const response = await NOTIFICATION_API.put(`/${notificationId}/read`)
  return response.data
}

export const deleteNotification = async (notificationId) => {
  await NOTIFICATION_API.delete(`/${notificationId}`)
}

export const createNotification = async (notificationData) => {
  const response = await NOTIFICATION_API.post('', notificationData)
  return response.data
}

export default NOTIFICATION_API
