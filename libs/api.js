// API utility functions for Next.js App Router
import { logError } from './logger'

function jsonResponse(body, status) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  })
}

export const handleApiError = (error) => {
  logError('API Error', error, {
    errorName: error?.name,
    errorMessage: error?.message
  })
  
  if (error.name === 'ValidationError') {
    return jsonResponse(
      {
        error: error.message || 'Validation Error',
        details: error.message,
      },
      400
    )
  }
  
  if (error.name === 'CastError') {
    return jsonResponse(
      {
        error: 'Invalid ID format'
      },
      400
    )
  }
  
  return jsonResponse(
    {
      error: 'Internal Server Error',
      message: process.env.NODE_ENV === 'development' ? error.message : 'Something went wrong'
    },
    500
  )
}
