import React from 'react'
import { useAuth } from '../../context/AuthContext'

export default function Footer() {
  const user = useAuth();
  console.log(user)
  return (
    <div>
      footer
    </div>
  )
}
