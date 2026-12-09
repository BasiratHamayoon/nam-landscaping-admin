"use client"

import { useEffect } from "react"
import { Provider, useDispatch } from "react-redux"
import { store } from "@/redux/store"
import { fetchCurrentUser } from "@/redux/actions/authActions"

function AuthInitializer({ children }) {
  const dispatch = useDispatch()

  useEffect(() => {
    dispatch(fetchCurrentUser())
  }, [dispatch])

  return children
}

export default function Providers({ children }) {
  return (
    <Provider store={store}>
      <AuthInitializer>{children}</AuthInitializer>
    </Provider>
  )
}