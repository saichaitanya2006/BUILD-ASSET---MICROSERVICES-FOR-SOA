import axios from 'axios'

const API = axios.create({
  baseURL: 'http://localhost:8085/api',
  headers: {
    'Content-Type': 'application/json'
  }
})

export const getRentals = async () => {
  const response = await API.get('/rentals')
  return response.data
}

export const getRentalsByContractor = async (contractorId) => {
  const response = await API.get(`/rentals/contractor/${contractorId}`)
  return response.data
}

export const createRental = async (rentalData) => {
  const response = await API.post('/rentals', rentalData)
  return response.data
}

export const updateRentalStatus = async (rentalId, status) => {
  const response = await API.put(
    `/rentals/${rentalId}/status`,
    null,
    { params: { status } }
  )
  return response.data
}

export default API